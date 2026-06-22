from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import LessonViewSet, KaraokeSongListView, KaraokeSongAdminViewSet

router = DefaultRouter()
router.register(r"", LessonViewSet, basename="lesson")

karaoke_router = DefaultRouter()
karaoke_router.register(r"admin", KaraokeSongAdminViewSet, basename="karaoke-admin")

urlpatterns = [
    path("karaoke/", KaraokeSongListView.as_view(), name="karaoke-list"),
    path("karaoke/", include(karaoke_router.urls)),
    path("", include(router.urls)),
]
