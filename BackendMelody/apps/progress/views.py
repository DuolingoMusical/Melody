from rest_framework import generics, status
from rest_framework.views import APIView
from rest_framework.response import Response
from django.db.models import Sum
from django.http import HttpResponse
from datetime import date
from .models import ProgressRecord, PracticeReminder
from .serializers import ProgressRecordSerializer, PracticeReminderSerializer


class ProgressStatsView(APIView):
    """HU-016: Overall progress stats for the user."""
    def get(self, request):
        user = request.user
        from apps.lessons.models import UserLesson
        from apps.exercises.models import ExerciseAttempt

        completed_lessons = UserLesson.objects.filter(user=user, completed=True).count()
        total_exercises = ExerciseAttempt.objects.filter(user=user).count()
        correct_exercises = ExerciseAttempt.objects.filter(user=user, is_correct=True).count()
        accuracy = round((correct_exercises / total_exercises * 100), 1) if total_exercises else 0

        weekly = ProgressRecord.objects.filter(user=user).order_by("-date")[:7]

        return Response({
            "level": user.level,
            "xp": user.xp,
            "xp_next": user.xp_next,
            "xp_percent": round(user.xp / user.xp_next * 100, 1) if user.xp_next else 0,
            "streak": user.streak,
            "completed_lessons": completed_lessons,
            "total_exercises": total_exercises,
            "accuracy_percent": accuracy,
            "instrument": str(user.instrument) if user.instrument else None,
            "initial_level": user.initial_level,
            "weekly_history": ProgressRecordSerializer(weekly, many=True).data,
        })


class ProgressHistoryView(generics.ListAPIView):
    """HU-016: Daily progress history."""
    serializer_class = ProgressRecordSerializer

    def get_queryset(self):
        return ProgressRecord.objects.filter(user=self.request.user).order_by("-date")[:30]


class ReminderListCreateView(generics.ListCreateAPIView):
    """HU-017: List and create practice reminders."""
    serializer_class = PracticeReminderSerializer

    def get_queryset(self):
        if getattr(self, "swagger_fake_view", False):
            return PracticeReminder.objects.none()
        return PracticeReminder.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class ReminderDetailView(generics.RetrieveUpdateDestroyAPIView):
    """HU-017: Update or delete a reminder."""
    serializer_class = PracticeReminderSerializer

    def get_queryset(self):
        if getattr(self, "swagger_fake_view", False):
            return PracticeReminder.objects.none()
        return PracticeReminder.objects.filter(user=self.request.user)


class CertificateListView(APIView):
    """List which certificates the user has unlocked."""

    def get(self, request):
        from apps.lessons.models import Lesson, UserLesson

        user = request.user
        certificates = []
        completed_ids = set(
            UserLesson.objects.filter(user=user, completed=True).values_list("lesson_id", flat=True)
        )

        instruments = Lesson.objects.filter(is_active=True).values_list("instrument__name", "instrument_id").distinct()
        seen = set()
        for instr_name, instr_id in instruments:
            if instr_id in seen or not instr_name:
                continue
            seen.add(instr_id)
            for level, level_label in [("beginner", "Principiante"), ("intermediate", "Intermedio"), ("advanced", "Avanzado")]:
                level_lessons = Lesson.objects.filter(instrument_id=instr_id, level=level, is_active=True)
                total = level_lessons.count()
                if total == 0:
                    continue
                completed = sum(1 for l in level_lessons if l.id in completed_ids)
                unlocked = completed == total
                certificates.append({
                    "instrument": instr_name,
                    "instrument_id": instr_id,
                    "level": level,
                    "level_label": level_label,
                    "completed": completed,
                    "total": total,
                    "unlocked": unlocked,
                })

        return Response(certificates)


class CertificateView(APIView):
    """Generate a PDF certificate. Accepts ?instrument=X&level=Y for specific certificates."""

    def get(self, request):
        from reportlab.lib.pagesizes import landscape, A4
        from reportlab.lib.colors import HexColor
        from reportlab.pdfgen import canvas as pdf_canvas
        from apps.lessons.models import Lesson, UserLesson
        from apps.exercises.models import ExerciseAttempt
        import io

        user = request.user
        req_instrument = request.query_params.get("instrument")
        req_level = request.query_params.get("level")

        if req_instrument and req_level:
            level_lessons = Lesson.objects.filter(
                instrument__name=req_instrument, level=req_level, is_active=True
            )
            total_level = level_lessons.count()
            completed_level = UserLesson.objects.filter(
                user=user, lesson__in=level_lessons, completed=True
            ).count()
            if total_level > 0 and completed_level < total_level:
                return Response(
                    {"detail": f"Aun no completaste todas las lecciones de {req_instrument} nivel {req_level} ({completed_level}/{total_level})."},
                    status=status.HTTP_400_BAD_REQUEST
                )
            instrument_name = req_instrument
            level_display = {"beginner": "Principiante", "intermediate": "Intermedio", "advanced": "Avanzado"}.get(req_level, req_level)
            completed = completed_level
            cert_title = f"CERTIFICADO DE {level_display.upper()}"
            cert_subtitle = f"Ha completado todas las lecciones de nivel {level_display}"
        else:
            instrument_name = str(user.instrument) if user.instrument else "General"
            level_display = {"beginner": "Principiante", "intermediate": "Intermedio", "advanced": "Avanzado"}.get(user.initial_level, "Principiante")
            completed = UserLesson.objects.filter(user=user, completed=True).count()
            cert_title = "CERTIFICADO DE AVANCE"
            cert_subtitle = f"Ha completado exitosamente el nivel {level_display}"

        total_exercises = ExerciseAttempt.objects.filter(user=user).count()
        correct = ExerciseAttempt.objects.filter(user=user, is_correct=True).count()
        accuracy = round((correct / total_exercises * 100), 1) if total_exercises else 0

        buf = io.BytesIO()
        w, h = landscape(A4)
        c = pdf_canvas.Canvas(buf, pagesize=landscape(A4))

        # Background gradient effect
        c.setFillColor(HexColor("#0d0d18"))
        c.rect(0, 0, w, h, fill=True)

        # Decorative border
        c.setStrokeColor(HexColor("#7c3aed"))
        c.setLineWidth(3)
        c.roundRect(30, 30, w - 60, h - 60, 15)

        # Inner border
        c.setStrokeColor(HexColor("#06b6d4"))
        c.setLineWidth(1)
        c.roundRect(40, 40, w - 80, h - 80, 12)

        # Top accent line
        c.setFillColor(HexColor("#7c3aed"))
        c.rect(40, h - 100, w - 80, 4, fill=True)

        # Title
        c.setFillColor(HexColor("#a78bfa"))
        c.setFont("Helvetica", 14)
        c.drawCentredString(w / 2, h - 85, "PLATAFORMA INTELIGENTE DE APRENDIZAJE MUSICAL CON IA")

        c.setFillColor(HexColor("#ffffff"))
        c.setFont("Helvetica-Bold", 36)
        c.drawCentredString(w / 2, h - 140, cert_title)

        # Decorative line
        c.setStrokeColor(HexColor("#06b6d4"))
        c.setLineWidth(2)
        c.line(w / 2 - 150, h - 155, w / 2 + 150, h - 155)

        # Body
        c.setFillColor(HexColor("#e0e0e0"))
        c.setFont("Helvetica", 16)
        c.drawCentredString(w / 2, h - 200, "Se certifica que")

        c.setFillColor(HexColor("#ffffff"))
        c.setFont("Helvetica-Bold", 28)
        c.drawCentredString(w / 2, h - 240, user.name.upper())

        c.setFillColor(HexColor("#e0e0e0"))
        c.setFont("Helvetica", 16)
        c.drawCentredString(w / 2, h - 280, cert_subtitle)
        c.drawCentredString(w / 2, h - 305, f"en el instrumento {instrument_name}")

        # Stats box
        box_y = h - 390
        c.setFillColor(HexColor("#1a1a2e"))
        c.roundRect(w / 2 - 200, box_y, 400, 60, 8, fill=True)
        c.setStrokeColor(HexColor("#7c3aed"))
        c.roundRect(w / 2 - 200, box_y, 400, 60, 8)

        c.setFillColor(HexColor("#a78bfa"))
        c.setFont("Helvetica-Bold", 12)
        c.drawCentredString(w / 2 - 120, box_y + 35, f"Nivel {user.level}")
        c.drawCentredString(w / 2 - 40, box_y + 35, f"{user.xp} XP")
        c.drawCentredString(w / 2 + 40, box_y + 35, f"{completed} lecciones")
        c.drawCentredString(w / 2 + 130, box_y + 35, f"{accuracy}% precisión")

        c.setFillColor(HexColor("#666680"))
        c.setFont("Helvetica", 9)
        c.drawCentredString(w / 2 - 120, box_y + 15, "NIVEL")
        c.drawCentredString(w / 2 - 40, box_y + 15, "EXPERIENCIA")
        c.drawCentredString(w / 2 + 40, box_y + 15, "COMPLETADAS")
        c.drawCentredString(w / 2 + 130, box_y + 15, "PRECISIÓN")

        # Date and signature line
        c.setFillColor(HexColor("#e0e0e0"))
        c.setFont("Helvetica", 12)
        c.drawCentredString(w / 2, 100, f"Emitido el {date.today().strftime('%d de %B de %Y')}")

        c.setStrokeColor(HexColor("#666680"))
        c.setLineWidth(0.5)
        c.line(w / 2 - 100, 70, w / 2 + 100, 70)
        c.setFillColor(HexColor("#888899"))
        c.setFont("Helvetica", 10)
        c.drawCentredString(w / 2, 55, "MelodyPath — Plataforma de Aprendizaje Musical")

        # Logo text
        c.setFillColor(HexColor("#7c3aed"))
        c.setFont("Helvetica-Bold", 18)
        c.drawString(60, h - 85, "MelodyPath")

        c.showPage()
        c.save()
        buf.seek(0)

        response = HttpResponse(buf, content_type="application/pdf")
        response["Content-Disposition"] = f'attachment; filename="certificado_melodypath_{user.name.replace(" ","_")}.pdf"'
        return response
