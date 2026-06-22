from django.urls import path
from .stripe_views import ProcessPaymentView, PremiumStatusView

urlpatterns = [
    path("process/", ProcessPaymentView.as_view(), name="payment-process"),
    path("status/", PremiumStatusView.as_view(), name="premium-status"),
]
