from rest_framework import generics, status
from rest_framework.views import APIView
from rest_framework.response import Response
from django.db import transaction
from django.utils import timezone
from django.db.models import Sum
from datetime import date, timedelta

from .models import Badge, UserBadge, Challenge, UserChallenge, Ranking
from .serializers import (
    BadgeSerializer, UserBadgeSerializer,
    ChallengeSerializer, UserChallengeSerializer, RankingSerializer
)


class BadgeListView(generics.ListAPIView):
    """HU-014: List all available badges."""
    serializer_class = BadgeSerializer
    queryset = Badge.objects.filter(is_active=True)


class UserBadgeListView(generics.ListAPIView):
    """HU-014: List badges earned by current user."""
    serializer_class = UserBadgeSerializer

    def get_queryset(self):
        return UserBadge.objects.filter(user=self.request.user).select_related("badge")


class ChallengeListView(generics.ListAPIView):
    """HU-015: List active daily/weekly challenges."""
    serializer_class = ChallengeSerializer

    def get_queryset(self):
        return Challenge.objects.filter(is_active=True)

    def list(self, request, *args, **kwargs):
        challenges = self.get_queryset()
        today = date.today()
        week_start = today - timedelta(days=today.weekday())
        result = []
        for ch in challenges:
            period = today if ch.frequency == "daily" else week_start
            user_ch, _ = UserChallenge.objects.get_or_create(
                user=request.user, challenge=ch, period_start=period,
                defaults={"progress": 0, "completed": False}
            )
            data = ChallengeSerializer(ch).data
            data["user_progress"] = user_ch.progress
            data["user_completed"] = user_ch.completed
            result.append(data)
        return Response(result)


class CompleteChallengeView(APIView):
    """HU-015: Mark a challenge step as done."""
    @transaction.atomic
    def post(self, request, pk):
        try:
            challenge = Challenge.objects.get(pk=pk, is_active=True)
        except Challenge.DoesNotExist:
            return Response({"detail": "Reto no encontrado."}, status=404)

        today = date.today()
        week_start = today - timedelta(days=today.weekday())
        period = today if challenge.frequency == "daily" else week_start

        user_ch, _ = UserChallenge.objects.select_for_update().get_or_create(
            user=request.user, challenge=challenge, period_start=period
        )
        if user_ch.completed:
            return Response({"detail": "Ya completaste este reto.", "already_done": True})

        user_ch.progress += 1
        if user_ch.progress >= challenge.target_count:
            user_ch.completed = True
            user_ch.completed_at = timezone.now()
            request.user.add_xp(challenge.xp_reward)
            if challenge.badge:
                UserBadge.objects.get_or_create(user=request.user, badge=challenge.badge)
            user_ch.save()
            return Response({
                "completed": True,
                "xp_earned": challenge.xp_reward,
                "message": f"¡Reto completado! +{challenge.xp_reward} XP",
            })
        user_ch.save()
        return Response({
            "completed": False,
            "progress": user_ch.progress,
            "target": challenge.target_count,
        })


class RankingView(APIView):
    """HU-020: Ranking semanal real — ordenado por XP ganado ESTA semana
    (no por XP total histórico). Ver gamification/services.compute_weekly_ranking
    para el detalle de por qué hacía falta este cambio."""
    def get(self, request):
        from .services import compute_weekly_ranking
        week_start, week_end = compute_weekly_ranking()

        rankings = list(
            Ranking.objects.filter(week_start=week_start)
            .select_related("user", "user__instrument")
            .order_by("position")[:20]
        )

        def serialize(r):
            u = r.user
            return {
                "position": r.position,
                "user_id": u.id,
                "user_name": u.name,
                "avatar_initial": u.avatar_initial,
                "level": u.level,
                "xp": r.xp_earned,
                "streak": u.streak,
                "instrument": str(u.instrument) if u.instrument else None,
                "lessons_completed": r.lessons_completed,
                "is_current_user": u.id == request.user.id,
            }

        result = [serialize(r) for r in rankings]

        # Si el usuario actual ganó XP esta semana pero no quedó en el top 20,
        # se agrega al final con su posición real para que siempre se vea.
        if not any(item["is_current_user"] for item in result):
            mine = Ranking.objects.filter(week_start=week_start, user=request.user).select_related("user__instrument").first()
            if mine:
                result.append(serialize(mine))

        return Response(result)


class MyRankingHistoryView(APIView):
    """HU-020: Evolución de la posición semanal del usuario.
    Antes el ranking solo mostraba la semana actual — no había forma de
    ver si fuiste subiendo o bajando de posición semana a semana. Esto
    devuelve las últimas N semanas en las que el usuario tuvo XP
    registrado (snapshot ya guardado en el modelo Ranking)."""

    def get(self, request):
        weeks = int(request.query_params.get("weeks", 8))
        weeks = max(1, min(weeks, 26))  # tope razonable

        history = list(
            Ranking.objects.filter(user=request.user)
            .order_by("-week_start")[:weeks]
        )
        history.reverse()  # de la más vieja a la más reciente, para graficar en orden

        # Cuántos participantes hubo cada semana, para dar contexto a la posición
        # (ej. "#3 de 12" se entiende mejor que un "#3" suelto).
        result = []
        for r in history:
            total_participants = Ranking.objects.filter(week_start=r.week_start).count()
            result.append({
                "week_start": r.week_start.isoformat(),
                "position": r.position,
                "xp_earned": r.xp_earned,
                "lessons_completed": r.lessons_completed,
                "total_participants": total_participants,
            })
        return Response(result)
