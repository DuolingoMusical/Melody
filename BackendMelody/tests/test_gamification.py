"""Tests de gamificación — XP, level up, streaks, insignias"""
from django.test import TestCase
from rest_framework.test import APIClient
from rest_framework import status
from apps.users.models import User


class TestAddXP(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            email="xp@test.com", name="XP User", password="pass1234"
        )

    def test_add_xp_incrementa_xp(self):
        self.user.add_xp(100)
        self.assertEqual(self.user.xp, 100)

    def test_level_up_al_superar_xp_next(self):
        xp_needed = self.user.xp_next
        self.user.add_xp(xp_needed)
        self.assertEqual(self.user.level, 2)
        self.assertEqual(self.user.xp, 0)

    def test_xp_next_incrementa_tras_subir_nivel(self):
        xp_needed = self.user.xp_next
        prev_xp_next = self.user.xp_next
        self.user.add_xp(xp_needed)
        self.assertGreater(self.user.xp_next, prev_xp_next)

    def test_level_up_multiple_niveles(self):
        xp_needed = self.user.xp_next * 4
        self.user.add_xp(xp_needed)
        self.assertGreaterEqual(self.user.level, 2)

    def test_add_xp_persiste_en_bd(self):
        self.user.add_xp(50)
        refreshed = User.objects.get(pk=self.user.pk)
        self.assertEqual(refreshed.xp, 50)

    def test_add_xp_retorna_nivel_actual(self):
        level = self.user.add_xp(10)
        self.assertEqual(level, self.user.level)


class TestStreakEndpoint(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(
            email="streak@test.com", name="Streak User", password="pass1234"
        )
        self.client.force_authenticate(user=self.user)

    def test_perfil_incluye_streak(self):
        res = self.client.get("/api/auth/me/")
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertIn("streak", res.data)
        self.assertIsInstance(res.data["streak"], int)

    def test_streak_inicial_es_cero(self):
        res = self.client.get("/api/auth/me/")
        self.assertEqual(res.data["streak"], 0)


class TestGamificationEndpoints(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(
            email="badges@test.com", name="Badges User", password="pass1234"
        )
        self.client.force_authenticate(user=self.user)

    def test_endpoint_logros_existe(self):
        res = self.client.get("/api/badges/")
        self.assertNotEqual(res.status_code, status.HTTP_404_NOT_FOUND)

    def test_endpoint_retos_existe(self):
        res = self.client.get("/api/challenges/")
        self.assertNotEqual(res.status_code, status.HTTP_404_NOT_FOUND)

    def test_logros_sin_autenticar_falla(self):
        self.client.force_authenticate(user=None)
        res = self.client.get("/api/badges/")
        self.assertEqual(res.status_code, status.HTTP_401_UNAUTHORIZED)
