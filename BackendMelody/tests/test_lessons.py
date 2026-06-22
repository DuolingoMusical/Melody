"""Tests de lecciones — HU-007, HU-013"""
from django.test import TestCase
from rest_framework.test import APIClient
from rest_framework import status
from apps.users.models import User
from apps.lessons.models import Lesson
from apps.instruments.models import Instrument


class TestListarLecciones(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(
            email="lessons@test.com", name="Lesson User", password="pass1234"
        )
        self.client.force_authenticate(user=self.user)
        self.instrument = Instrument.objects.create(name="Piano", slug="piano")
        Lesson.objects.create(
            title="Intro al Piano",
            instrument=self.instrument,
            level="beginner",
            order=1,
            xp_reward=50,
            is_premium=False,
            is_active=True,
        )
        Lesson.objects.create(
            title="Técnica Avanzada",
            instrument=self.instrument,
            level="advanced",
            order=2,
            xp_reward=100,
            is_premium=True,
            is_active=True,
        )

    def test_listar_lecciones_autenticado(self):
        res = self.client.get("/api/lessons/")
        self.assertEqual(res.status_code, status.HTTP_200_OK)

    def test_listar_sin_autenticar_falla(self):
        self.client.force_authenticate(user=None)
        res = self.client.get("/api/lessons/")
        self.assertEqual(res.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_usuario_free_no_ve_lecciones_premium(self):
        self.user.is_premium = False
        self.user.save()
        res = self.client.get("/api/lessons/")
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        titles = [l["title"] for l in res.data.get("results", res.data)]
        self.assertNotIn("Técnica Avanzada", titles)

    def test_usuario_premium_ve_todas_las_lecciones(self):
        self.user.is_premium = True
        self.user.save()
        res = self.client.get("/api/lessons/")
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        titles = [l["title"] for l in res.data.get("results", res.data)]
        self.assertIn("Técnica Avanzada", titles)


class TestCompletarLeccion(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(
            email="complete@test.com", name="Complete User", password="pass1234"
        )
        self.client.force_authenticate(user=self.user)
        self.instrument = Instrument.objects.create(name="Guitarra", slug="guitarra")
        self.lesson = Lesson.objects.create(
            title="Do Mayor",
            instrument=self.instrument,
            level="beginner",
            order=1,
            xp_reward=50,
            is_premium=False,
            is_active=True,
        )

    def test_completar_leccion_da_xp(self):
        xp_before = self.user.xp
        res = self.client.post(f"/api/lessons/{self.lesson.id}/complete/")
        self.assertIn(res.status_code, [status.HTTP_200_OK, status.HTTP_201_CREATED])
        self.user.refresh_from_db()
        self.assertEqual(self.user.xp, xp_before + self.lesson.xp_reward)

    def test_completar_misma_leccion_dos_veces_no_duplica_xp(self):
        self.client.post(f"/api/lessons/{self.lesson.id}/complete/")
        xp_after_first = User.objects.get(pk=self.user.pk).xp
        self.client.post(f"/api/lessons/{self.lesson.id}/complete/")
        xp_after_second = User.objects.get(pk=self.user.pk).xp
        self.assertEqual(xp_after_first, xp_after_second)

    def test_completar_sin_autenticar_falla(self):
        self.client.force_authenticate(user=None)
        res = self.client.post(f"/api/lessons/{self.lesson.id}/complete/")
        self.assertEqual(res.status_code, status.HTTP_401_UNAUTHORIZED)
