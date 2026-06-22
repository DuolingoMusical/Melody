from django.urls import path
from .stripe_views import CreateCheckoutSessionView, StripeWebhookView, PremiumStatusView

urlpatterns = [
    path("create-checkout-session/", CreateCheckoutSessionView.as_view(), name="payment-process"),
    path("webhook/", StripeWebhookView.as_view(), name="stripe-webhook"),
    path("status/", PremiumStatusView.as_view(), name="premium-status"),
]
