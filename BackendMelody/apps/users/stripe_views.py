"""
Stripe payment integration for MelodyPath Premium.
Implements Checkout Sessions and Webhooks.
"""
import logging
import stripe
from datetime import timedelta
from django.utils import timezone
from django.conf import settings
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework import status
from django.http import HttpResponse

logger = logging.getLogger(__name__)

stripe.api_key = getattr(settings, "STRIPE_SECRET_KEY", None)
STRIPE_WEBHOOK_SECRET = getattr(settings, "STRIPE_WEBHOOK_SECRET", "")

PREMIUM_DAYS = 30


class CreateCheckoutSessionView(APIView):
    """Creates a Stripe Checkout Session for Premium Subscription."""
    permission_classes = [IsAuthenticated]

    def post(self, request):
        user = request.user

        if user.is_premium and user.premium_until and user.premium_until > timezone.now():
            return Response({
                "detail": "Ya eres usuario Premium."
            }, status=status.HTTP_400_BAD_REQUEST)

        frontend_url = getattr(settings, "FRONTEND_URL", "http://localhost:3000")
        
        try:
            checkout_session = stripe.checkout.Session.create(
                payment_method_types=['card'],
                line_items=[
                    {
                        'price_data': {
                            'currency': 'usd',
                            'product_data': {
                                'name': 'MelodyPath Premium (30 días)',
                                'description': 'Acceso a MelodyPath Premium por 30 días',
                            },
                            'unit_amount': 999, # $9.99 USD
                        },
                        'quantity': 1,
                    },
                ],
                mode='payment',
                success_url=f"{frontend_url}/premium/success?session_id={{CHECKOUT_SESSION_ID}}",
                cancel_url=f"{frontend_url}/premium/cancel",
                client_reference_id=str(user.id),
                customer_email=user.email,
            )
            return Response({'url': checkout_session.url})
        except Exception as e:
            logger.error("Error creating Stripe checkout session: %s", str(e))
            return Response({'detail': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class StripeWebhookView(APIView):
    """Handles Stripe webhooks."""
    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):
        payload = request.body
        event = None

        try:
            import json
            event = stripe.Event.construct_from(json.loads(payload), stripe.api_key)
            logger.warning("Stripe Webhook: Procesando evento sin validación de firma secreta (modo demo).")
        except ValueError as e:
            return HttpResponse(status=400)

        # Handle the checkout.session.completed event
        if event['type'] == 'checkout.session.completed':
            session = event['data']['object']
            user_id = session.get('client_reference_id')

            if user_id:
                from apps.users.models import User
                try:
                    user = User.objects.get(id=user_id)
                    user.is_premium = True
                    # A better approach is fetching subscription and getting current_period_end
                    user.premium_until = timezone.now() + timedelta(days=PREMIUM_DAYS)
                    user.save(update_fields=["is_premium", "premium_until"])
                    logger.info("Stripe Webhook: Premium activated for user %s", user.email)
                except User.DoesNotExist:
                    logger.error("Stripe Webhook: User with id %s not found", user_id)

        # Further events (invoice.payment_succeeded, customer.subscription.deleted) 
        # could be handled here to maintain the subscription state.

        return HttpResponse(status=200)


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
