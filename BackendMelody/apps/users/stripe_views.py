"""
Payment simulation for MelodyPath Premium.
Simulates a checkout flow without external payment providers.
"""
import logging
from datetime import timedelta
from django.utils import timezone
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework import status

logger = logging.getLogger(__name__)

PREMIUM_DAYS = 30


class ProcessPaymentView(APIView):
    """Simulate payment processing and activate premium."""
    permission_classes = [IsAuthenticated]

    def post(self, request):
        user = request.user

        if user.is_premium and user.premium_until and user.premium_until > timezone.now():
            days_left = (user.premium_until - timezone.now()).days
            return Response({
                "detail": "Ya eres usuario Premium.",
                "is_premium": True,
                "days_remaining": days_left,
            })

        card_last4 = request.data.get("card_last4", "4242")
        card_name = request.data.get("card_name", user.name)

        user.is_premium = True
        user.premium_until = timezone.now() + timedelta(days=PREMIUM_DAYS)
        user.save(update_fields=["is_premium", "premium_until"])

        logger.info("Premium activated (simulated) for %s — card ending %s", user.email, card_last4)

        return Response({
            "detail": "Pago procesado exitosamente.",
            "is_premium": True,
            "premium_until": user.premium_until,
            "days_remaining": PREMIUM_DAYS,
            "transaction_id": f"SIM-{user.id}-{int(timezone.now().timestamp())}",
            "amount": "$9.99 USD",
            "card_last4": card_last4,
        })


class PremiumStatusView(APIView):
    """Get current premium status."""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        days_remaining = 0
        if user.premium_until:
            days_remaining = max(0, (user.premium_until - timezone.now()).days)

        return Response({
            "is_premium": user.is_premium,
            "premium_until": user.premium_until,
            "days_remaining": days_remaining,
        })
