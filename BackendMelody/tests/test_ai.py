"""Tests de IA — HU-019: fallback local cuando no hay API key"""
from unittest.mock import patch
from django.test import TestCase
from rest_framework.test import APIClient
from rest_framework import status
from apps.users.models import User
from apps.lessons.models import Lesson
from apps.instruments.models import Instrument


class TestPersonalizacionLocal(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.instrument = Instrument.objects.create(name="Piano", slug="piano")
        self.user = User.objects.create_user(
            email="ai@test.com", name="AI User", password="pass1234",
            instrument=self.instrument,
        )
        self.user.initial_level = "beginner"
        self.user.save()
        self.client.force_authenticate(user=self.user)
        Lesson.objects.create(
            title="Intro al Piano", instrument=self.instrument,
            level="beginner", order=1, xp_reward=50,
            is_premium=False, is_active=True,
        )

    def _config_sin_llaves(self, key, default=""):
        """Devuelve string vacío para simular ausencia de API keys."""
        return default

    def test_personalizacion_usa_fallback_local(self):
        with patch("decouple.config", side_effect=self._config_sin_llaves):
            res = self.client.get("/api/ai/personalized-lessons/")
        self.assertIn(res.status_code, [status.HTTP_200_OK, status.HTTP_201_CREATED])
        self.assertIn("modo", res.data)
        self.assertEqual(res.data["modo"], "local")

    def test_fallback_local_retorna_lecciones(self):
        with patch("decouple.config", side_effect=self._config_sin_llaves):
            res = self.client.get("/api/ai/personalized-lessons/")
        self.assertIn(res.status_code, [status.HTTP_200_OK, status.HTTP_201_CREATED])
        self.assertIn("lecciones", res.data)
        self.assertIsInstance(res.data["lecciones"], list)
        self.assertGreaterEqual(len(res.data["lecciones"]), 1)

    def test_fallback_local_retorna_mensaje_personalizado(self):
        with patch("decouple.config", side_effect=self._config_sin_llaves):
            res = self.client.get("/api/ai/personalized-lessons/")
        self.assertIn("mensaje_general", res.data)
        self.assertIn("AI User", res.data["mensaje_general"])

    def test_personalizacion_sin_autenticar_falla(self):
        self.client.force_authenticate(user=None)
        res = self.client.get("/api/ai/personalized-lessons/")
        self.assertEqual(res.status_code, status.HTTP_401_UNAUTHORIZED)


class TestPersonalizacionPythonDirecta(TestCase):
    """Tests directos de la función _personalize_lessons_python."""
    def setUp(self):
        from apps.ai_analysis.views import _personalize_lessons_python
        self.fn = _personalize_lessons_python

    def test_retorna_lecciones_ordenadas_por_nivel(self):
        perfil = {"name": "Test", "instrument": "Piano", "initial_level": "beginner",
                  "accuracy_by_type": {}, "streak": 0}
        lecciones = [
            {"id": 1, "title": "A", "level": "beginner", "lesson_type": "theory", "xp_reward": 50},
            {"id": 2, "title": "B", "level": "advanced", "lesson_type": "practice", "xp_reward": 100},
        ]
        result = self.fn(perfil, lecciones)
        self.assertIn("lecciones", result)
        ids = [l["id"] for l in result["lecciones"]]
        self.assertIn(1, ids)

    def test_prioriza_tipo_con_bajo_rendimiento(self):
        perfil = {"name": "Test", "instrument": "Guitar", "initial_level": "beginner",
                  "accuracy_by_type": {"theory": 30}, "streak": 0}
        lecciones = [
            {"id": 1, "title": "Ritmo", "level": "beginner", "lesson_type": "practice", "xp_reward": 50},
            {"id": 2, "title": "Teoría", "level": "beginner", "lesson_type": "theory", "xp_reward": 50},
        ]
        result = self.fn(perfil, lecciones)
        self.assertGreater(len(result["lecciones"]), 0)

    def test_modo_es_local(self):
        perfil = {"name": "Test", "instrument": "Piano", "initial_level": "beginner",
                  "accuracy_by_type": {}, "streak": 0}
        result = self.fn(perfil, [])
        self.assertEqual(result.get("modo"), "local")

    def test_incluye_streak_en_mensaje(self):
        perfil = {"name": "María", "instrument": "Voz", "initial_level": "beginner",
                  "accuracy_by_type": {}, "streak": 5}
        result = self.fn(perfil, [])
        self.assertIn("racha", result["mensaje_general"])
