import logging
import time
import json
import math
import re
import random
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from django.core.files.storage import default_storage
from django.conf import settings
from .models import AIAnalysis, UserRecommendation, LessonFeedback, TutorChatMessage
from .serializers import (
    AIAnalysisSerializer, RecommendationSerializer, LessonFeedbackSerializer,
    TutorChatSerializer, TutorChatMessageSerializer,
)

logger = logging.getLogger(__name__)


# ── Conversión nombre de nota → Hz ──────────────────────────
# Soporta notación inglesa (C, D, E, F, G, A, B) y solfeo en español
# (Do, Re, Mi, Fa, Sol, La, Si), con sostenido opcional "#" y octava
# opcional (por defecto 4). También acepta un número en Hz directo.
# Nota: no se soportan bemoles ("b") para evitar ambigüedad con la nota B.
_NOTE_SEMITONES = {
    "C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11,
    "DO": 0, "RE": 2, "MI": 4, "FA": 5, "SOL": 7, "LA": 9, "SI": 11,
}
_NOTE_RE = re.compile(r"^(DO|RE|MI|FA|SOL|LA|SI|[A-G])(#)?(-?\d+)?$")


def note_name_to_hz(name: str):
    """Convierte un nombre de nota a frecuencia en Hz, o None si no se reconoce."""
    if not name:
        return None
    raw = name.strip()
    try:
        return float(raw)
    except ValueError:
        pass

    s = raw.upper().replace("Á", "A").replace("É", "E").replace("Í", "I").replace("Ó", "O").replace("Ú", "U")
    m = _NOTE_RE.match(s)
    if not m:
        return None
    letter, sharp, octave_str = m.groups()
    semitone = _NOTE_SEMITONES.get(letter)
    if semitone is None:
        return None
    if sharp:
        semitone += 1
    octave = int(octave_str) if octave_str else 4
    midi = (octave + 1) * 12 + semitone
    return 440.0 * (2 ** ((midi - 69) / 12))


def analyze_audio_with_librosa(audio_path: str, target_hz=None, target_bpm=None) -> dict:
    """
    Real audio analysis using librosa.
    Detects pitch, tempo, chroma features and estimates accuracy.
    Si se pasa target_hz (la nota que el ejercicio pedía tocar), el pitch_accuracy
    se calcula según la desviación en cents respecto a esa nota objetivo.
    Si no hay target_hz, se mide la estabilidad de la afinación detectada
    (qué tan constante es el tono a lo largo del audio), en vez de comparar
    contra una frecuencia fija arbitraria.

    Lo mismo para el ritmo: si se pasa target_bpm (el tempo real del
    ejercicio/canción), rhythm_accuracy se calcula por la desviación
    porcentual contra ESE tempo. Antes siempre usaba `tempo / 1.2`,
    una fórmula sin relación con el tempo que el ejercicio pedía —
    daba una cifra alta o baja sin importar si realmente seguiste el
    ritmo correcto.
    HU-009, HU-010, HU-011
    """
    try:
        import librosa
        import numpy as np

        y, sr = librosa.load(audio_path, sr=None, mono=True)

        # Tempo
        tempo, _ = librosa.beat.beat_track(y=y, sr=sr)

        # Pitch (fundamental frequency via pyin)
        f0, voiced_flag, _ = librosa.pyin(y, fmin=librosa.note_to_hz("C2"), fmax=librosa.note_to_hz("C7"))
        f0_valid = f0[voiced_flag & ~np.isnan(f0)]
        avg_pitch = float(np.mean(f0_valid)) if len(f0_valid) > 0 else 0.0

        # Chroma (chord estimation)
        chroma = librosa.feature.chroma_cqt(y=y, sr=sr)
        dominant_note_idx = int(np.argmax(np.mean(chroma, axis=1)))
        notes = ["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"]
        dominant_note = notes[dominant_note_idx]

        cents_off = None
        if target_hz and avg_pitch > 0:
            # Comparación real contra la nota objetivo del ejercicio.
            cents_off = abs(1200 * math.log2(avg_pitch / target_hz))
            # 0 cents = perfecto; 50 cents (cuarto de tono) o más = 0%.
            pitch_accuracy = max(0.0, 100 - (cents_off / 50) * 100)
        elif len(f0_valid) > 1:
            # Sin nota objetivo: medir estabilidad del tono (desviación estándar en cents).
            cents_series = 1200 * np.log2(f0_valid / np.mean(f0_valid))
            pitch_accuracy = max(0.0, 100 - float(np.std(cents_series)))
        else:
            pitch_accuracy = 0.0

        bpm_deviation_pct = None
        if target_bpm and float(tempo) > 0:
            bpm_deviation_pct = abs(float(tempo) - target_bpm) / target_bpm * 100
            # 0% de desviación = perfecto; 50% o más = 0%.
            rhythm_accuracy = max(0.0, 100 - bpm_deviation_pct * 2)
        else:
            # Sin tempo objetivo conocido: heurística genérica anterior,
            # solo como aproximación (no hay con qué comparar el tempo real).
            rhythm_accuracy = min(100.0, float(tempo) / 1.2)

        overall = (pitch_accuracy + rhythm_accuracy) / 2

        return {
            "tempo_bpm": float(tempo),
            "target_bpm": target_bpm,
            "bpm_deviation_pct": round(bpm_deviation_pct, 1) if bpm_deviation_pct is not None else None,
            "avg_pitch_hz": round(avg_pitch, 2),
            "target_hz": round(target_hz, 2) if target_hz else None,
            "cents_off": round(cents_off, 1) if cents_off is not None else None,
            "dominant_note": dominant_note,
            "pitch_accuracy": round(pitch_accuracy, 2),
            "rhythm_accuracy": round(rhythm_accuracy, 2),
            "overall_accuracy": round(overall, 2),
            "detected_notes": [dominant_note],
            "strengths": ["Buen tempo" if rhythm_accuracy > 70 else ""],
            "weaknesses": ["Mejorar afinación" if pitch_accuracy < 60 else ""],
        }
    except Exception as e:
        return {"error": str(e), "overall_accuracy": 0}


def generate_recommendations(user, analysis: AIAnalysis) -> list:
    """HU-011: Generate personalized recommendations based on weaknesses."""
    from apps.lessons.models import Lesson
    recs = []
    if analysis.pitch_accuracy and analysis.pitch_accuracy < 60:
        lessons = Lesson.objects.filter(
            lesson_type="practice", is_active=True,
            level=user.initial_level or "beginner"
        )[:3]
        for lesson in lessons:
            rec = UserRecommendation.objects.create(
                user=user, lesson=lesson,
                reason="Tu afinación necesita práctica. Esta lección puede ayudarte.",
                priority=1
            )
            recs.append(rec)
    return recs


class AudioAnalysisView(APIView):
    """HU-009, HU-010: Submit audio for real-time AI analysis using librosa."""
    MAX_AUDIO_SIZE = 10 * 1024 * 1024  # 10 MB
    ALLOWED_AUDIO_TYPES = {"audio/wav", "audio/mpeg", "audio/ogg", "audio/webm", "audio/flac", "audio/mp4"}

    def post(self, request):
        audio_file = request.FILES.get("audio")
        exercise_id = request.data.get("exercise_id")

        if not audio_file:
            return Response({"detail": "No se recibió archivo de audio."}, status=400)
        if audio_file.size > self.MAX_AUDIO_SIZE:
            return Response({"detail": "El archivo excede el límite de 10 MB."}, status=400)
        if audio_file.content_type and audio_file.content_type not in self.ALLOWED_AUDIO_TYPES:
            return Response({"detail": "Tipo de archivo no soportado."}, status=400)

        start_time = time.time()
        path = default_storage.save(f"ai/audio/{audio_file.name}", audio_file)
        full_path = default_storage.path(path)

        exercise = None
        target_hz = None
        if exercise_id:
            from apps.exercises.models import Exercise
            exercise = Exercise.objects.filter(id=exercise_id).first()
            if exercise and exercise.exercise_type in ("pitch", "note_recognition", "ear_training"):
                target_hz = note_name_to_hz(exercise.correct_answer)

        # El BPM objetivo (tempo real del ejercicio/canción/karaoke) lo manda
        # el frontend directamente, ya que Exercise no tiene un campo de BPM
        # propio — esto evita inventar una relación forzada con otro modelo.
        target_bpm = None
        raw_bpm = request.data.get("target_bpm")
        if raw_bpm:
            try:
                target_bpm = float(raw_bpm)
            except (TypeError, ValueError):
                target_bpm = None

        result = analyze_audio_with_librosa(full_path, target_hz=target_hz, target_bpm=target_bpm)

        # ── TensorFlow: instrument classification (YAMNet) ──
        from .tf_services import classify_instrument, analyze_pitch_crepe
        instrument_result = classify_instrument(full_path)

        # ── TensorFlow: enhanced pitch detection (CREPE) ──
        crepe_result = analyze_pitch_crepe(full_path, target_hz=target_hz)
        if crepe_result.get("crepe_confidence", 0) > 0.6 and "pitch_accuracy" in crepe_result:
            result["pitch_accuracy"] = crepe_result["pitch_accuracy"]
            result["overall_accuracy"] = (
                crepe_result["pitch_accuracy"] + result.get("rhythm_accuracy", 0)
            ) / 2

        elapsed_ms = int((time.time() - start_time) * 1000)

        analysis = AIAnalysis.objects.create(
            user=request.user,
            analysis_type="audio",
            exercise=exercise,
            audio_file=path,
            accuracy_score=result.get("overall_accuracy"),
            pitch_accuracy=result.get("pitch_accuracy"),
            rhythm_accuracy=result.get("rhythm_accuracy"),
            detected_notes=result.get("detected_notes", []),
            strengths=[s for s in result.get("strengths",[]) if s],
            weaknesses=[w for w in result.get("weaknesses",[]) if w],
            feedback_text=f"Precisión general: {result.get('overall_accuracy',0):.1f}%",
            raw_result={
                **result,
                "instrument_classification": instrument_result,
                "crepe_analysis": crepe_result,
            },
            detected_instrument=instrument_result.get("detected_instrument", ""),
            instrument_confidence=instrument_result.get("instrument_confidence"),
            pitch_confidence=crepe_result.get("crepe_confidence"),
            processing_time_ms=elapsed_ms,
        )

        # XP for submitting audio
        request.user.add_xp(10)

        return Response(AIAnalysisSerializer(analysis).data)


class PerformanceAnalysisView(APIView):
    """HU-011: Analyze user performance and return AI recommendations."""
    def post(self, request):
        from apps.exercises.models import ExerciseAttempt
        recent_attempts = ExerciseAttempt.objects.filter(
            user=request.user
        ).order_by("-attempted_at")[:20]

        if not recent_attempts.exists():
            return Response({"detail": "No hay suficientes datos para analizar."}, status=400)

        total = recent_attempts.count()
        correct = recent_attempts.filter(is_correct=True).count()
        accuracy = round((correct / total) * 100, 2)

        analysis = AIAnalysis.objects.create(
            user=request.user,
            analysis_type="performance",
            accuracy_score=accuracy,
            feedback_text=f"Has respondido correctamente el {accuracy}% de los ejercicios recientes.",
            strengths=["Constancia en la práctica"] if total >= 10 else [],
            weaknesses=["Aumentar la frecuencia de práctica"] if total < 10 else [],
            recommendations=_get_ai_recs(accuracy),
        )
        return Response(AIAnalysisSerializer(analysis).data)


class RecommendationsView(APIView):
    """HU-011: Get personalized AI recommendations."""
    def get(self, request):
        recs = UserRecommendation.objects.filter(user=request.user, is_seen=False)[:10]
        return Response(RecommendationSerializer(recs, many=True).data)


def _get_ai_recs(accuracy: float) -> list:
    if accuracy >= 80:
        return ["Estás listo para el siguiente nivel", "Intenta ejercicios avanzados"]
    elif accuracy >= 50:
        return ["Practica ejercicios de ritmo", "Repasa la teoría musical básica"]
    return ["Repasa las lecciones del nivel principiante", "Practica 10 minutos diarios"]


def _personalize_lessons_python(user_profile: dict, available: list) -> dict:
    """
    Personalization logic without Claude.
    Scores each lesson based on the user's weak exercise types,
    level match, and lesson_type balance (theory vs practice).
    Returns the same shape as the Claude response.
    """
    user_level    = user_profile.get("initial_level") or user_profile.get("level") or "beginner"
    accuracy      = user_profile.get("accuracy_by_type", {})
    weak_types    = {t for t, pct in accuracy.items() if pct < 60}
    name          = user_profile.get("name", "Músico")
    instrument    = user_profile.get("instrument", "tu instrumento")
    streak        = user_profile.get("streak", 0)

    LEVEL_ORDER = {"beginner": 0, "intermediate": 1, "advanced": 2}
    user_lvl_n  = LEVEL_ORDER.get(user_level, 0)

    def score(l: dict) -> float:
        s = 0.0
        lvl_n = LEVEL_ORDER.get(l.get("level", "beginner"), 0)
        # Prefer same level; slightly ok one above
        if lvl_n == user_lvl_n:
            s += 3.0
        elif lvl_n == user_lvl_n + 1:
            s += 1.0
        # Prioritize lesson_type matching weak exercise types
        ltype = l.get("lesson_type", "")
        if ltype in weak_types:
            s += 2.5
        # XP incentive
        s += min(l.get("xp_reward", 0) / 100, 1.0)
        # Pequeño jitter aleatorio para que los empates no salgan siempre
        # en el mismo orden si el estudiante regenera sin haber hecho nada
        # nuevo (antes esto era 100% determinista).
        s += random.uniform(0, 0.4)
        return s

    sorted_lessons = sorted(available, key=score, reverse=True)

    # Ensure mix: at least 1 theory and 1 practice if available
    selected: list = []
    theory   = [l for l in sorted_lessons if l.get("lesson_type") == "theory"]
    practice = [l for l in sorted_lessons if l.get("lesson_type") == "practice"]
    other    = [l for l in sorted_lessons if l.get("lesson_type") not in ("theory", "practice")]

    if theory:
        selected.append(theory[0])
    if practice:
        selected.append(practice[0])

    remaining = [l for l in sorted_lessons if l not in selected]
    for l in remaining:
        if len(selected) >= 4:
            break
        selected.append(l)

    # Build explanations based on the scoring rationale
    def explain(l: dict) -> str:
        ltype = l.get("lesson_type", "")
        lvl   = l.get("level", "beginner")
        if ltype in weak_types:
            return (
                f"Tu rendimiento en ejercicios de tipo '{ltype}' está por debajo del 60%. "
                f"Esta lección te ayudará a reforzar esa área."
            )
        if lvl == user_level:
            return (
                f"Esta lección de {ltype} está perfectamente alineada con tu nivel actual "
                f"({lvl}) y complementa tu ruta de aprendizaje."
            )
        return (
            f"Una vez consolidado tu nivel actual, esta lección de {ltype} "
            f"te abrirá el camino al siguiente nivel."
        )

    streak_msg = f" ¡Llevas {streak} días de racha, sigue así!" if streak >= 3 else ""
    msg = (
        f"Hola {name}, basándome en tu progreso en {instrument} he seleccionado "
        f"las lecciones que más te benefician ahora mismo.{streak_msg}"
    )

    return {
        "mensaje_general": msg,
        "lecciones": [
            {**l, "ai_explanation": explain(l)} for l in selected
        ],
        "tokens_usados": 0,
        "modo": "local",
    }


class PersonalizedLessonsView(APIView):
    """HU-011, HU-013: Generate personalized lesson recommendations using Claude AI."""

    def get(self, request):
        from apps.lessons.models import Lesson, UserLesson
        from apps.exercises.models import ExerciseAttempt
        from django.utils import timezone
        from decouple import config

        user = request.user

        # ── Build user profile ────────────────────────────────
        completed_ids = list(
            UserLesson.objects.filter(user=user, completed=True)
            .values_list("lesson_id", flat=True)
        )

        recent = ExerciseAttempt.objects.filter(user=user).order_by("-attempted_at")[:30]
        type_stats: dict = {}
        for attempt in recent:
            t = attempt.exercise.exercise_type if attempt.exercise else "general"
            s = type_stats.setdefault(t, {"correct": 0, "total": 0})
            s["total"] += 1
            if attempt.is_correct:
                s["correct"] += 1
        accuracy_by_type = {
            t: round(v["correct"] / v["total"] * 100, 1)
            for t, v in type_stats.items()
            if v["total"] > 0
        }

        instrument_name = user.instrument.name if user.instrument else "General"
        user_profile = {
            "name": user.name,
            "instrument": instrument_name,
            "level": user.level,
            "xp": user.xp,
            "streak": user.streak,
            "initial_level": user.initial_level or "beginner",
            "is_premium": user.is_premium,
            "completed_lessons": len(completed_ids),
            "accuracy_by_type": accuracy_by_type,
        }

        # ── Filter available lessons ──────────────────────────
        # Excluye lecciones que el usuario ya marcó como "no me interesa" /
        # "ya la sé" — antes la IA podía seguir sugiriendo lo mismo para siempre.
        feedback_ids = list(
            LessonFeedback.objects.filter(user=user).values_list("lesson_id", flat=True)
        )
        excluded_ids = set(completed_ids) | set(feedback_ids)

        qs = Lesson.objects.filter(is_active=True).exclude(id__in=excluded_ids)
        if user.instrument:
            qs = qs.filter(instrument=user.instrument)
        if not user.is_premium:
            qs = qs.filter(is_premium=False)
        available = list(
            qs.values(
                "id", "title", "level", "lesson_type",
                "xp_reward", "duration_minutes", "description",
                "video_url", "content",
            )
        )

        # Also try without instrument filter if no lessons found
        if not available and user.instrument:
            available = list(
                Lesson.objects.filter(is_active=True)
                .exclude(id__in=excluded_ids)
                .filter(is_premium=False)
                .values(
                    "id", "title", "level", "lesson_type",
                    "xp_reward", "duration_minutes", "description",
                    "video_url", "content",
                )
            )

        # ── Variedad: evita repetir exactamente lo último mostrado ────
        # Antes, pedir recomendaciones dos veces seguidas sin hacer nada
        # nuevo devolvía casi siempre lo mismo (mismo orden de BD, mismo
        # heurístico determinista). El frontend manda los ids que ya vio
        # en ?recent=1,2,3 y, si queda suficiente variedad sin ellos, se
        # excluyen; además se mezcla el orden para que el desempate no
        # sea siempre igual.
        recent_param = request.query_params.get("recent", "")
        recent_ids = {int(x) for x in recent_param.split(",") if x.strip().isdigit()}
        if recent_ids:
            without_recent = [l for l in available if l["id"] not in recent_ids]
            if len(without_recent) >= 3:
                available = without_recent
        random.shuffle(available)
        available = available[:20]

        if not available:
            return Response({
                "mensaje_general": "¡Ya completaste todas las lecciones disponibles! Sigue practicando con los ejercicios.",
                "lecciones": [],
                "tokens_usados": 0,
                "modo": "completo",
                "generado_en": timezone.now().isoformat(),
            })

        # ── Build shared AI prompt ────────────────────────────
        lecciones_sin_contenido = [
            {k: v for k, v in l.items() if k not in ("video_url", "content")}
            for l in available
        ]
        ai_prompt = f"""Eres un tutor musical experto en MelodyPath. Analiza el perfil del estudiante y selecciona entre 3 y 5 lecciones del catálogo disponible.

PERFIL DEL ESTUDIANTE:
{json.dumps(user_profile, ensure_ascii=False, indent=2)}

LECCIONES DISPONIBLES:
{json.dumps(lecciones_sin_contenido, ensure_ascii=False, indent=2)}

Responde ÚNICAMENTE con un JSON válido con esta estructura exacta (sin texto adicional):
{{
  "mensaje_general": "Mensaje motivador personalizado de 1-2 oraciones dirigido al estudiante por su nombre",
  "lecciones": [
    {{
      "id": <id de la lección>,
      "ai_explanation": "Por qué esta lección es ideal para este estudiante en este momento (1-2 oraciones)"
    }}
  ]
}}

Criterios de selección:
- Prioriza lecciones adecuadas al nivel del estudiante ({user_profile['initial_level']})
- Si tiene bajo rendimiento en algún tipo de ejercicio, prioriza lecciones de ese tipo
- Mezcla tipos: teoría y práctica
- Selecciona exactamente entre 3 y 5 lecciones
- Varía la redacción de "mensaje_general" y de cada "ai_explanation" en cada llamada — evita frases genéricas repetidas, suena natural y conversacional, como si conocieras el progreso reciente del estudiante
"""

        def _parse_ai_json(raw: str):
            try:
                return json.loads(raw)
            except json.JSONDecodeError:
                import re
                match = re.search(r"```(?:json)?\s*(\{.*?\})\s*```", raw, re.DOTALL)
                return json.loads(match.group(1)) if match else None

        # ── Try Claude → Gemini → Python fallback ────────────
        anthropic_key = config("ANTHROPIC_API_KEY", default="")
        gemini_key = config("GEMINI_API_KEY", default="")

        use_claude = bool(anthropic_key) and not anthropic_key.startswith("sk-ant-xxx")
        use_gemini = bool(gemini_key) and not gemini_key.startswith("AIzaSy-xxx")

        enriched = []
        tokens_used = 0
        modo = "local"

        if use_claude:
            try:
                import anthropic

                client = anthropic.Anthropic(api_key=anthropic_key)
                message = client.messages.create(
                    model="claude-3-haiku-20240307",
                    max_tokens=1024,
                    messages=[{"role": "user", "content": ai_prompt}],
                )

                raw = message.content[0].text.strip()
                tokens_used = message.usage.input_tokens + message.usage.output_tokens
                ai_result = _parse_ai_json(raw)

                if ai_result:
                    lesson_map = {l["id"]: l for l in available}
                    for rec in ai_result.get("lecciones", []):
                        lesson_data = lesson_map.get(rec["id"])
                        if lesson_data:
                            enriched.append({**lesson_data, "ai_explanation": rec.get("ai_explanation", "")})
                    mensaje_general = ai_result.get("mensaje_general", "")
                    modo = "claude"

            except Exception:
                logger.warning("Claude API failed for personalized lessons", exc_info=True)

        if not enriched and use_gemini:
            try:
                import google.generativeai as genai

                genai.configure(api_key=gemini_key)
                model = genai.GenerativeModel("gemini-1.5-flash")
                response = model.generate_content(ai_prompt)

                raw = response.text.strip()
                tokens_used = 0  # Gemini free tier no expone conteo de tokens fácilmente
                ai_result = _parse_ai_json(raw)

                if ai_result:
                    lesson_map = {l["id"]: l for l in available}
                    for rec in ai_result.get("lecciones", []):
                        lesson_data = lesson_map.get(rec["id"])
                        if lesson_data:
                            enriched.append({**lesson_data, "ai_explanation": rec.get("ai_explanation", "")})
                    mensaje_general = ai_result.get("mensaje_general", "")
                    modo = "gemini"

            except Exception:
                logger.warning("Gemini API failed for personalized lessons", exc_info=True)

        if not enriched:
            result = _personalize_lessons_python(user_profile, available)
            enriched = result["lecciones"]
            mensaje_general = result["mensaje_general"]

        # ── Persist recommendations ───────────────────────────
        UserRecommendation.objects.filter(user=user, is_seen=False).update(is_seen=True)
        for item in enriched:
            lesson_obj = Lesson.objects.filter(id=item["id"]).first()
            if lesson_obj:
                UserRecommendation.objects.create(
                    user=user,
                    lesson=lesson_obj,
                    reason=item.get("ai_explanation", ""),
                    priority=1,
                )

        return Response({
            "mensaje_general": mensaje_general,
            "lecciones": enriched,
            "tokens_usados": tokens_used,
            "modo": modo,
            "generado_en": timezone.now().isoformat(),
        })


class LessonFeedbackView(APIView):
    """Marca una lección recomendada como "no me interesa" / "ya la sé"
    para que PersonalizedLessonsView deje de sugerirla. Antes no existía
    ninguna forma de que el usuario le "enseñara" algo a las recomendaciones."""

    def post(self, request):
        serializer = LessonFeedbackSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        feedback, _ = LessonFeedback.objects.update_or_create(
            user=request.user,
            lesson_id=serializer.validated_data["lesson"].id,
            defaults={"feedback_type": serializer.validated_data["feedback_type"]},
        )
        return Response(LessonFeedbackSerializer(feedback).data, status=status.HTTP_201_CREATED)

    def delete(self, request):
        """Deshace el feedback (por si el usuario se equivocó de botón)."""
        lesson_id = request.data.get("lesson")
        LessonFeedback.objects.filter(user=request.user, lesson_id=lesson_id).delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


def _ai_complete(prompt: str):
    """Helper compartido para llamar a Claude → Gemini con la misma cadena
    de fallback que usa PersonalizedLessonsView. Devuelve (texto, tokens, modo).
    Si ninguna IA externa está configurada, devuelve (None, 0, "local")."""
    from decouple import config

    anthropic_key = config("ANTHROPIC_API_KEY", default="")
    gemini_key = config("GEMINI_API_KEY", default="")
    use_claude = bool(anthropic_key) and not anthropic_key.startswith("sk-ant-xxx")
    use_gemini = bool(gemini_key) and not gemini_key.startswith("AIzaSy-xxx")

    if use_claude:
        try:
            import anthropic
            client = anthropic.Anthropic(api_key=anthropic_key)
            message = client.messages.create(
                model="claude-3-haiku-20240307", max_tokens=400,
                messages=[{"role": "user", "content": prompt}],
            )
            text = message.content[0].text.strip()
            tokens = message.usage.input_tokens + message.usage.output_tokens
            return text, tokens, "claude"
        except Exception:
            logger.warning("Claude API failed in _ai_complete", exc_info=True)

    if use_gemini:
        try:
            import google.generativeai as genai
            genai.configure(api_key=gemini_key)
            model = genai.GenerativeModel("gemini-1.5-flash")
            response = model.generate_content(prompt)
            return response.text.strip(), 0, "gemini"
        except Exception:
            logger.warning("Gemini API failed in _ai_complete", exc_info=True)

    return None, 0, "local"


class TutorChatHistoryView(APIView):
    """Devuelve el historial de chat persistido del usuario (últimos 50
    mensajes). Antes el chat vivía solo en memoria del navegador y se
    perdía al recargar — ahora se puede recuperar la conversación."""

    def get(self, request):
        messages = TutorChatMessage.objects.filter(user=request.user).order_by("created_at")[:50]
        return Response(TutorChatMessageSerializer(messages, many=True).data)

    def delete(self, request):
        """Borra el historial para empezar una conversación nueva."""
        TutorChatMessage.objects.filter(user=request.user).delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class TutorChatView(APIView):
    """Mini-tutor conversacional sobre las recomendaciones actuales.
    Antes el mensaje del tutor IA era texto fijo de una sola pasada — esto
    permite hacerle una pregunta de seguimiento ("¿por qué esta lección?",
    "dame algo más fácil", etc.) y obtener una respuesta con el mismo
    contexto del estudiante. Cada turno se persiste en TutorChatMessage
    para que la conversación sobreviva a un refresh o a cerrar sesión."""

    def post(self, request):
        serializer = TutorChatSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user_message = serializer.validated_data["message"]

        user = request.user
        instrument_name = user.instrument.name if user.instrument else "General"

        # Usamos el historial persistido en BD (no el que mande el cliente)
        # como fuente de verdad — evita desincronizaciones entre pestañas/sesiones.
        previous = list(TutorChatMessage.objects.filter(user=user).order_by("-created_at")[:6])
        previous.reverse()
        history_text = "\n".join(
            f"{'Estudiante' if m.role == 'user' else 'Tutor'}: {m.text}" for m in previous
        )

        TutorChatMessage.objects.create(user=user, role="user", text=user_message)

        nivel_actual = user.initial_level or "sin evaluar"
        history_display = history_text or "(sin mensajes previos)"
        prompt = f"""Eres el tutor musical de IA de MelodyPath, conversando con un estudiante real.

PERFIL DEL ESTUDIANTE:
- Nombre: {user.name}
- Instrumento: {instrument_name}
- Nivel: {nivel_actual} (nivel de gamificación {user.level}, {user.xp} XP)
- Racha actual: {user.streak} días

CONVERSACIÓN PREVIA:
{history_display}

NUEVO MENSAJE DEL ESTUDIANTE:
{user_message}

Responde en español, en 2-4 oraciones, tono cercano y motivador, como un tutor real. Si pregunta por qué se le recomienda algo, justifica con su nivel/racha/instrumento. No inventes datos que no tengas."""

        text, tokens, modo = _ai_complete(prompt)
        if not text:
            # Fallback sin IA externa: respuesta genérica pero contextual.
            weak_note = ""
            text = (
                f"Gracias por tu mensaje, {user.name}. Ahora mismo estás en nivel "
                f"{user.initial_level or 'sin evaluar'} con {user.streak} días de racha"
                f"{' — ¡vas muy bien!' if user.streak >= 3 else '.'} "
                f"Sigue completando lecciones de {instrument_name} para que pueda darte "
                f"recomendaciones cada vez más afinadas.{weak_note}"
            )

        TutorChatMessage.objects.create(user=user, role="tutor", text=text)
        return Response({"reply": text, "tokens_usados": tokens, "modo": modo})
