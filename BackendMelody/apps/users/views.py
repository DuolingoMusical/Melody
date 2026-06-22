from rest_framework import generics, status, permissions
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.views import TokenBlacklistView
from django.contrib.auth import authenticate
from django.contrib.auth.tokens import PasswordResetTokenGenerator
from django.core.mail import send_mail
from django.conf import settings
from django.utils.encoding import force_bytes, force_str
from django.utils.http import urlsafe_base64_encode, urlsafe_base64_decode

import logging

from .models import User
from .serializers import (
    UserSerializer, RegisterSerializer, LoginSerializer,
    PasswordResetSerializer, PasswordResetConfirmSerializer,
    UpdateInstrumentSerializer, AdminUserSerializer
)

logger = logging.getLogger(__name__)


class RegisterView(APIView):
    """HU-001: Register new user."""
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        refresh = RefreshToken.for_user(user)
        return Response({
            "access": str(refresh.access_token),
            "refresh": str(refresh),
            "user": UserSerializer(user).data,
        }, status=status.HTTP_201_CREATED)


class LoginView(APIView):
    """HU-002: Secure login with JWT."""
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.validated_data["user"]
        refresh = RefreshToken.for_user(user)
        return Response({
            "access": str(refresh.access_token),
            "refresh": str(refresh),
            "user": UserSerializer(user).data,
        })


class GoogleLoginView(APIView):
    """HU-002: Login/register with Google OAuth2."""
    authentication_classes = []
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        from google.oauth2 import id_token as google_id_token
        from google.auth.transport import requests as google_requests

        token = request.data.get("token")
        if not token:
            return Response({"detail": "Token de Google requerido."}, status=status.HTTP_400_BAD_REQUEST)

        client_id = getattr(settings, "GOOGLE_CLIENT_ID", None)
        if not client_id:
            return Response({"detail": "Google Auth no configurado en el servidor."}, status=status.HTTP_503_SERVICE_UNAVAILABLE)

        try:
            info = google_id_token.verify_oauth2_token(token, google_requests.Request(), client_id)
        except ValueError:
            return Response({"detail": "Token de Google inválido o expirado."}, status=status.HTTP_401_UNAUTHORIZED)

        email = info.get("email")
        name = info.get("name", email.split("@")[0])

        user, created = User.objects.get_or_create(email=email, defaults={"name": name})
        if created:
            user.set_unusable_password()
            user.save()

        refresh = RefreshToken.for_user(user)
        return Response({
            "access": str(refresh.access_token),
            "refresh": str(refresh),
            "user": UserSerializer(user).data,
            "created": created,
        }, status=status.HTTP_200_OK if not created else status.HTTP_201_CREATED)


class MeView(generics.RetrieveUpdateAPIView):
    """Get / update current user profile."""
    serializer_class = UserSerializer

    def get_object(self):
        return self.request.user


class PasswordResetView(APIView):
    """HU-002: Password recovery by email.

    Antes el link del correo solo llevaba `?email=...` (sin token), y no
    existía ningún endpoint que aceptara una contraseña nueva — además
    `settings.FRONTEND_URL` ni siquiera estaba definido, así que esto
    fallaba con 500 en cada intento. Ahora genera un token firmado
    (igual al que usa Django para su propio password reset) y un uid,
    y el link apunta a una página real que sí puede completar el cambio.
    """
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = PasswordResetSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        email = serializer.validated_data["email"]
        user = User.objects.get(email=email)

        uid = urlsafe_base64_encode(force_bytes(user.pk))
        token = PasswordResetTokenGenerator().make_token(user)
        reset_link = f"{settings.FRONTEND_URL}/reset-password?uid={uid}&token={token}"

        try:
            send_mail(
                subject="Recupera tu contraseña — MelodyPath",
                message=f"Visita este enlace para restablecer tu contraseña: {reset_link}\n\nSi no pediste esto, ignora este correo.",
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=[email],
            )
        except Exception:
            logger.warning("Failed to send password reset email to %s", email, exc_info=True)
        return Response({"detail": "Correo de recuperación enviado."})


class PasswordResetConfirmView(APIView):
    """Valida el token del correo y aplica la nueva contraseña.
    Antes este endpoint no existía — el flujo de recuperación terminaba
    en un link que no llevaba a ningún lado."""
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = PasswordResetConfirmSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        uid = serializer.validated_data["uid"]
        token = serializer.validated_data["token"]
        new_password = serializer.validated_data["new_password"]

        try:
            user_id = force_str(urlsafe_base64_decode(uid))
            user = User.objects.get(pk=user_id)
        except (User.DoesNotExist, ValueError, TypeError, OverflowError):
            return Response({"detail": "Enlace de recuperación inválido."}, status=status.HTTP_400_BAD_REQUEST)

        if not PasswordResetTokenGenerator().check_token(user, token):
            return Response({"detail": "El enlace expiró o ya fue usado. Solicita uno nuevo."}, status=status.HTTP_400_BAD_REQUEST)

        user.set_password(new_password)
        user.save(update_fields=["password"])
        return Response({"detail": "Contraseña actualizada. Ya puedes iniciar sesión."})


class UpdateInstrumentView(APIView):
    """HU-005, HU-006: Select or change main instrument."""
    def patch(self, request):
        from apps.instruments.models import Instrument
        serializer = UpdateInstrumentSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            instrument = Instrument.objects.get(id=serializer.validated_data["instrument"])
        except Instrument.DoesNotExist:
            return Response({"detail": "Instrumento no encontrado."}, status=404)
        request.user.instrument = instrument
        request.user.save(update_fields=["instrument"])
        return Response(UserSerializer(request.user).data)


# ── Admin Views (HU-021) ──────────────────────────────
class AdminUserListView(generics.ListAPIView):
    serializer_class = AdminUserSerializer
    permission_classes = [permissions.IsAdminUser]
    queryset = User.objects.select_related("instrument").all()
    search_fields = ["name","email"]
    filterset_fields = ["role","is_active","is_premium"]


class AdminUserDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = AdminUserSerializer
    permission_classes = [permissions.IsAdminUser]
    queryset = User.objects.all()
