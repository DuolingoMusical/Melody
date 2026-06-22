"""Tests de autenticación — HU-001, HU-002, HU-005"""
import pytest
from django.test import TestCase
from rest_framework.test import APIClient
from rest_framework import status
from apps.users.models import User


class TestRegister(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.url = "/api/auth/register/"

    def test_registro_exitoso(self):
        res = self.client.post(self.url, {
            "name": "Ana García",
            "email": "ana@test.com",
            "password": "pass1234",
        }, format="json")
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        self.assertIn("access", res.data)
        self.assertIn("refresh", res.data)
        self.assertEqual(res.data["user"]["email"], "ana@test.com")

    def test_registro_email_duplicado(self):
        User.objects.create_user(email="dup@test.com", name="Dup", password="pass")
        res = self.client.post(self.url, {
            "name": "Otro",
            "email": "dup@test.com",
            "password": "pass1234",
        }, format="json")
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)

    def test_registro_sin_email_falla(self):
        res = self.client.post(self.url, {"name": "Sin Email", "password": "pass"}, format="json")
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)

    def test_registro_password_corta_falla(self):
        res = self.client.post(self.url, {
            "name": "Test", "email": "short@test.com", "password": "abc",
        }, format="json")
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)


class TestLogin(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.url = "/api/auth/login/"
        self.user = User.objects.create_user(
            email="login@test.com", name="Login User", password="pass1234"
        )

    def test_login_exitoso(self):
        res = self.client.post(self.url, {
            "email": "login@test.com", "password": "pass1234",
        }, format="json")
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertIn("access", res.data)
        self.assertEqual(res.data["user"]["email"], "login@test.com")

    def test_login_password_incorrecta(self):
        res = self.client.post(self.url, {
            "email": "login@test.com", "password": "wrongpass",
        }, format="json")
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)

    def test_login_usuario_inexistente(self):
        res = self.client.post(self.url, {
            "email": "noexiste@test.com", "password": "pass1234",
        }, format="json")
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)

    def test_login_usuario_inactivo(self):
        self.user.is_active = False
        self.user.save()
        res = self.client.post(self.url, {
            "email": "login@test.com", "password": "pass1234",
        }, format="json")
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)


class TestPerfil(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(
            email="me@test.com", name="Me User", password="pass1234"
        )
        self.client.force_authenticate(user=self.user)

    def test_obtener_perfil(self):
        res = self.client.get("/api/auth/me/")
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(res.data["email"], "me@test.com")
        self.assertEqual(res.data["name"], "Me User")

    def test_perfil_sin_autenticacion(self):
        self.client.force_authenticate(user=None)
        res = self.client.get("/api/auth/me/")
        self.assertEqual(res.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_perfil_contiene_campos_requeridos(self):
        res = self.client.get("/api/auth/me/")
        for campo in ["id", "name", "email", "role", "level", "xp", "streak", "is_premium"]:
            self.assertIn(campo, res.data)


class TestSeleccionInstrumento(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(
            email="inst@test.com", name="Inst User", password="pass1234"
        )
        self.client.force_authenticate(user=self.user)

    def test_instrumento_inexistente_falla(self):
        res = self.client.patch("/api/auth/me/instrument/",
                                {"instrument": 9999}, format="json")
        self.assertEqual(res.status_code, status.HTTP_404_NOT_FOUND)

    def test_sin_autenticacion_falla(self):
        self.client.force_authenticate(user=None)
        res = self.client.patch("/api/auth/me/instrument/",
                                {"instrument": 1}, format="json")
        self.assertEqual(res.status_code, status.HTTP_401_UNAUTHORIZED)
