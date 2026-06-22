from django.urls import path
from .. import views

urlpatterns = [
    path("", views.RankingView.as_view(), name="ranking"),
    path("history/", views.MyRankingHistoryView.as_view(), name="ranking-history"),
]
