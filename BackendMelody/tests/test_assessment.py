"""Tests de evaluación inicial — HU-003, HU-004"""
from django.test import TestCase
from rest_framework.test import APIClient
from rest_framework import status
from apps.users.models import User
from apps.assessment.models import AssessmentQuestion
from apps.assessment.views import classify_level


def _make_question(**kwargs):
    defaults = dict(
        question="¿Cuántos años llevas estudiando música?",
        category="theory",
        options=["0", "1-2", "3-5", "+5"],
        correct_answer="1-2",
        level_indicator="beginner",
        order=1,
        is_active=True,
    )
    defaults.update(kwargs)
    return AssessmentQuestion.objects.create(**defaults)


class TestClassifyLevel(TestCase):
    def test_nivel_beginner(self):
        self.assertEqual(classify_level(0), "beginner")
        self.assertEqual(classify_level(44), "beginner")

    def test_nivel_intermediate(self):
        self.assertEqual(classify_level(45), "intermediate")
        self.assertEqual(classify_level(74), "intermediate")

    def test_nivel_advanced(self):
        self.assertEqual(classify_level(75), "advanced")
        self.assertEqual(classify_level(100), "advanced")


class TestGetAssessmentQuestions(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(
            email="assess@test.com", name="Assess User", password="pass1234"
        )
        self.client.force_authenticate(user=self.user)
        _make_question()

    def test_obtener_preguntas_sin_autenticar_falla(self):
        self.client.force_authenticate(user=None)
        res = self.client.get("/api/assessment/initial/")
        self.assertEqual(res.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_obtener_preguntas_autenticado(self):
        res = self.client.get("/api/assessment/initial/")
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertIn("questions", res.data)
        self.assertIsInstance(res.data["questions"], list)
        self.assertGreaterEqual(len(res.data["questions"]), 1)

    def test_respuesta_incluye_already_done(self):
        res = self.client.get("/api/assessment/initial/")
        self.assertIn("already_done", res.data)

    def test_respuesta_incluye_instrumento(self):
        res = self.client.get("/api/assessment/initial/")
        self.assertIn("instrument", res.data)


class TestSubmitAssessment(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(
            email="submit@test.com", name="Submit User", password="pass1234"
        )
        self.client.force_authenticate(user=self.user)
        self.q1 = _make_question()

    def test_enviar_respuestas_validas(self):
        res = self.client.post("/api/assessment/initial/submit/", {
            "answers": [{"question_id": self.q1.id, "answer": "1-2"}],
        }, format="json")
        self.assertIn(res.status_code, [status.HTTP_200_OK, status.HTTP_201_CREATED])
        self.assertIn("assigned_level", res.data)

    def test_enviar_sin_respuestas_falla(self):
        res = self.client.post("/api/assessment/initial/submit/", {
            "answers": [],
        }, format="json")
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)

    def test_enviar_sin_autenticar_falla(self):
        self.client.force_authenticate(user=None)
        res = self.client.post("/api/assessment/initial/submit/", {
            "answers": [{"question_id": self.q1.id, "answer": "1-2"}],
        }, format="json")
        self.assertEqual(res.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_nivel_asignado_es_valido(self):
        res = self.client.post("/api/assessment/initial/submit/", {
            "answers": [{"question_id": self.q1.id, "answer": "1-2"}],
        }, format="json")
        self.assertIn(res.data["assigned_level"], ["beginner", "intermediate", "advanced"])
