from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAdminUser
from django.db.models import Count
from django.http import HttpResponse
from datetime import date, timedelta
import csv, json

from apps.users.models import User, Notification
from apps.lessons.models import Lesson, UserLesson
from apps.exercises.models import ExerciseAttempt
from apps.gamification.models import Challenge, Badge


class AdminStatsView(APIView):
    """HU-025: Platform-wide statistics for admin."""
    permission_classes = [IsAdminUser]

    def get(self, request):
        today = date.today()
        week_ago = today - timedelta(days=7)

        total_users      = User.objects.filter(is_active=True).count()
        new_this_week    = User.objects.filter(date_joined__date__gte=week_ago).count()
        premium_users    = User.objects.filter(is_premium=True).count()
        total_lessons    = Lesson.objects.filter(is_active=True).count()
        completions      = UserLesson.objects.filter(completed=True).count()
        total_attempts   = ExerciseAttempt.objects.count()
        correct_attempts = ExerciseAttempt.objects.filter(is_correct=True).count()
        avg_accuracy     = (correct_attempts / total_attempts) if total_attempts else 0

        popular = (
            UserLesson.objects
            .filter(completed=True)
            .values("lesson__title", "lesson__id")
            .annotate(completions=Count("id"))
            .order_by("-completions")[:5]
        )

        daily_active = []
        for i in range(6, -1, -1):
            d     = today - timedelta(days=i)
            count = ExerciseAttempt.objects.filter(attempted_at__date=d).values("user").distinct().count()
            daily_active.append({"date": d.isoformat(), "users": count})

        return Response({
            "total_users":          total_users,
            "new_this_week":        new_this_week,
            "premium_users":        premium_users,
            "total_lessons":        total_lessons,
            "total_completions":    completions,
            "avg_accuracy_percent": round(avg_accuracy * 100, 1),
            "popular_lessons":      list(popular),
            "daily_active_users":   daily_active,
        })


class AdminPlatformStatsView(APIView):
    """HU-025: Extended platform metrics."""
    permission_classes = [IsAdminUser]

    def get(self, request):
        return Response({
            "users_by_role": {
                "user":    User.objects.filter(role="user").count(),
                "admin":   User.objects.filter(role="admin").count(),
                "premium": User.objects.filter(is_premium=True).count(),
            },
            "lessons_by_level": {
                "beginner":     Lesson.objects.filter(level="beginner").count(),
                "intermediate": Lesson.objects.filter(level="intermediate").count(),
                "advanced":     Lesson.objects.filter(level="advanced").count(),
            },
            "total_challenges":        Challenge.objects.filter(is_active=True).count(),
            "total_badges":            Badge.objects.filter(is_active=True).count(),
            "total_exercise_attempts": ExerciseAttempt.objects.count(),
        })


def _serialize_notification(n: Notification) -> dict:
    return {
        "id":         n.id,
        "title":      n.title,
        "message":    n.message,
        "type":       n.notif_type,
        "sent_by":    n.sent_by.name if n.sent_by else "Sistema",
        "target":     "all" if not n.target_user_id else f"user:{n.target_user_id}",
        "created_at": n.created_at.date().isoformat(),
        "read":       n.is_read,
    }


class AdminNotificationsView(APIView):
    """HU-025: List platform-wide admin notifications.

    Antes esto vivía en una lista de Python en memoria, lo que se pierde en
    cada reinicio y no funciona con más de un worker de gunicorn (el
    docker-compose del proyecto usa --workers 2). Ahora persiste en la BD."""
    permission_classes = [IsAdminUser]

    def get(self, request):
        notifs = Notification.objects.select_related("sent_by")[:100]
        return Response([_serialize_notification(n) for n in notifs])


class AdminSendNotificationView(APIView):
    """HU-025: Broadcast notification to all or specific user."""
    permission_classes = [IsAdminUser]

    def post(self, request):
        title          = request.data.get("title", "").strip()
        message        = request.data.get("message", "").strip()
        notif_type     = request.data.get("type", "info")
        target_user_id = request.data.get("user_id")

        if not title or not message:
            return Response({"detail": "title y message son requeridos."}, status=400)

        notif = Notification.objects.create(
            title=title, message=message, notif_type=notif_type,
            sent_by=request.user, target_user_id=target_user_id or None,
        )

        recipients = 1 if target_user_id else User.objects.filter(is_active=True).count()
        return Response({
            "detail":       f"Notificación enviada a {recipients} usuario(s).",
            "notification": _serialize_notification(notif),
        }, status=201)

    def delete(self, request):
        Notification.objects.all().delete()
        return Response({"detail": "Todas las notificaciones fueron eliminadas."})


class AdminReportExportView(APIView):
    """HU-025: Export platform report as JSON or CSV.

    El parámetro se llama `export_format`, NO `format`. "format" es una
    palabra reservada por Django REST Framework: con DEFAULT_CONTENT_NEGOTIATION,
    cualquier `?format=algo` se intercepta ANTES de llegar a este método
    para elegir un renderer. Como no hay un renderer registrado con
    format="csv", DRF respondía 404 sin ejecutar nada de este código —
    por eso ?format=json funcionaba (coincide con JSONRenderer) pero
    ?format=csv siempre fallaba."""
    permission_classes = [IsAdminUser]

    def get(self, request):
        fmt   = request.query_params.get("export_format", "json").lower()
        today = date.today()

        users_qs = User.objects.filter(is_active=True).values(
            "id", "name", "email", "role", "level", "xp", "streak",
            "is_premium", "initial_level", "date_joined"
        )
        users_data = []
        for u in users_qs:
            row = dict(u)
            row["date_joined"] = row["date_joined"].date().isoformat() if row["date_joined"] else ""
            users_data.append(row)

        lessons_qs = list(Lesson.objects.filter(is_active=True).values(
            "id", "title", "level", "lesson_type", "xp_reward", "duration_minutes", "is_premium"
        ))

        total_completions = UserLesson.objects.filter(completed=True).count()
        total_attempts    = ExerciseAttempt.objects.count()
        correct_attempts  = ExerciseAttempt.objects.filter(is_correct=True).count()

        report = {
            "generated_at":  today.isoformat(),
            "generated_by":  request.user.name,
            "summary": {
                "total_users":              len(users_data),
                "premium_users":            sum(1 for u in users_data if u["is_premium"]),
                "total_lessons":            len(lessons_qs),
                "total_completions":        total_completions,
                "total_exercise_attempts":  total_attempts,
                "accuracy_percent":         round((correct_attempts / total_attempts * 100), 1) if total_attempts else 0,
            },
            "users":   users_data,
            "lessons": lessons_qs,
        }

        if fmt == "json":
            resp = HttpResponse(
                json.dumps(report, indent=2, ensure_ascii=False),
                content_type="application/json"
            )
            resp["Content-Disposition"] = f'attachment; filename="melodypath_report_{today}.json"'
            return resp

        if fmt == "csv":
            resp = HttpResponse(content_type="text/csv; charset=utf-8")
            resp["Content-Disposition"] = f'attachment; filename="melodypath_report_{today}.csv"'
            resp.write("\ufeff")   # BOM for Excel

            w = csv.writer(resp)
            w.writerow(["=== REPORTE MELODYPATH ==="])
            w.writerow(["Generado el", today.isoformat(), "por", request.user.name])
            w.writerow([])

            w.writerow(["=== RESUMEN ==="])
            for k, v in report["summary"].items():
                w.writerow([k.replace("_", " ").title(), v])
            w.writerow([])

            w.writerow(["=== USUARIOS ==="])
            w.writerow(["ID","Nombre","Email","Rol","Nivel","XP","Racha","Premium","Nivel Musical","Fecha Registro"])
            for u in users_data:
                w.writerow([u["id"], u["name"], u["email"], u["role"],
                            u["level"], u["xp"], u["streak"],
                            "Sí" if u["is_premium"] else "No",
                            u["initial_level"] or "Sin evaluar", u["date_joined"]])
            w.writerow([])

            w.writerow(["=== LECCIONES ==="])
            w.writerow(["ID","Título","Nivel","Tipo","XP","Duración(min)","Premium"])
            for l in lessons_qs:
                w.writerow([l["id"], l["title"], l["level"], l["lesson_type"],
                            l["xp_reward"], l["duration_minutes"],
                            "Sí" if l["is_premium"] else "No"])
            return resp

        return Response({"detail": "Use ?export_format=json o ?export_format=csv"}, status=400)
