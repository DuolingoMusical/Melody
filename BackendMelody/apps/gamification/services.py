"""
Otorgamiento automático de insignias (badges).

Antes de este archivo, el campo `Badge.condition` nunca se evaluaba en
ningún lado del código: las insignias solo se otorgaban si estaban
vinculadas a un Challenge (CompleteChallengeView). Insignias como
"Primera Lección", "Racha de 3 días", "Nivel 5", "Centurión", etc.
existían en la base de datos pero jamás se entregaban a nadie.

Esta función se llama desde `User.add_xp()` (cada vez que el usuario gana
XP: ejercicio, lección, evaluación de módulo, análisis de audio) y revisa,
por el `slug` de cada insignia activa, si el usuario ya cumple la condición.
Usa `get_or_create` por lo que es seguro llamarla repetidamente.
"""
from datetime import timedelta
from django.db.models import Sum
from django.utils import timezone
from .models import Badge, UserBadge, Ranking


def _has_completed_a_lesson(user) -> bool:
    from apps.lessons.models import UserLesson
    return UserLesson.objects.filter(user=user, completed=True).exists()


def _has_perfect_score(user) -> bool:
    from apps.assessment.models import ModuleEvaluation, UserAssessment
    if ModuleEvaluation.objects.filter(user=user, score=100).exists():
        return True
    return UserAssessment.objects.filter(user=user, score=100).exists()


def _exercise_count(user) -> int:
    from apps.exercises.models import ExerciseAttempt
    return ExerciseAttempt.objects.filter(user=user).count()


def _shared_achievements_count(user) -> int:
    from apps.community.models import SharedAchievement
    return SharedAchievement.objects.filter(user=user).count()


# slug → función que recibe el usuario y devuelve True/False
BADGE_CONDITIONS = {
    "first_lesson": lambda u: _has_completed_a_lesson(u),
    "streak_3": lambda u: u.streak >= 3,
    "streak_7": lambda u: u.streak >= 7,
    "perfect_score": lambda u: _has_perfect_score(u),
    "level_5": lambda u: u.level >= 5,
    "level_10": lambda u: u.level >= 10,
    "100_exercises": lambda u: _exercise_count(u) >= 100,
    "social_star": lambda u: _shared_achievements_count(u) >= 5,
    "early_bird": lambda u: timezone.localtime().hour < 8,
    # "weekly_champion" se otorga vía Challenge (CompleteChallengeView), no aquí.
}


def check_and_award_badges(user) -> list:
    """Revisa todas las insignias activas con condición conocida y otorga
    las que el usuario ya cumple. Devuelve la lista de insignias nuevas."""
    newly_awarded = []
    badges = Badge.objects.filter(is_active=True, slug__in=BADGE_CONDITIONS.keys())
    already_earned = set(
        UserBadge.objects.filter(user=user, badge__in=badges).values_list("badge_id", flat=True)
    )
    for badge in badges:
        if badge.id in already_earned:
            continue
        check = BADGE_CONDITIONS.get(badge.slug)
        if check and check(user):
            UserBadge.objects.get_or_create(user=user, badge=badge)
            newly_awarded.append(badge)
    return newly_awarded


def compute_weekly_ranking(week_start=None):
    """Calcula y persiste el ranking semanal real a partir del XP ganado
    ESTA semana (ProgressRecord), no del XP total histórico acumulado.

    Antes, RankingView ordenaba a todos los usuarios por `user.xp` total
    desde que se registraron — eso no era un ranking "semanal", siempre
    favorecía a las cuentas más viejas y nunca se reiniciaba. El modelo
    `Ranking` (pensado justo para guardar el snapshot semanal) tampoco se
    llenaba nunca. Esta función sí lo hace, usando `ProgressRecord.xp_earned`
    (que ahora se actualiza desde `User.add_xp()`).

    Se llama en cada GET a /ranking/ (no hay Celery configurado en el
    proyecto), así que recalcula y actualiza el snapshot de la semana
    actual cada vez — es barato porque solo opera sobre los usuarios
    activos de esta semana.
    """
    from apps.progress.models import ProgressRecord
    from apps.lessons.models import UserLesson

    today = timezone.localdate()
    if week_start is None:
        week_start = today - timedelta(days=today.weekday())  # lunes de esta semana
    week_end = week_start + timedelta(days=6)

    totals = (
        ProgressRecord.objects.filter(date__gte=week_start, date__lte=week_end)
        .values("user_id")
        .annotate(total_xp=Sum("xp_earned"))
        .filter(total_xp__gt=0)
        .order_by("-total_xp")
    )

    seen_user_ids = []
    for position, row in enumerate(totals, start=1):
        user_id = row["user_id"]
        seen_user_ids.append(user_id)
        lessons_completed = UserLesson.objects.filter(
            user_id=user_id, completed=True,
            completed_at__date__gte=week_start, completed_at__date__lte=week_end,
        ).count()
        Ranking.objects.update_or_create(
            user_id=user_id, week_start=week_start,
            defaults={
                "xp_earned": row["total_xp"],
                "position": position,
                "lessons_completed": lessons_completed,
            },
        )
    # Limpia posiciones viejas de usuarios que ya no tienen XP esta semana
    # (p. ej. si se recalculara con datos corregidos).
    Ranking.objects.filter(week_start=week_start).exclude(user_id__in=seen_user_ids).delete()

    return week_start, week_end
