from django.urls import path
from . import views

urlpatterns = [
    path("audio/", views.AudioAnalysisView.as_view(), name="ai-audio"),
    path("analyze/", views.PerformanceAnalysisView.as_view(), name="ai-analyze"),
    path("recommendations/", views.RecommendationsView.as_view(), name="ai-recommendations"),
    path("personalized-lessons/", views.PersonalizedLessonsView.as_view(), name="ai-personalized-lessons"),
    path("lesson-feedback/", views.LessonFeedbackView.as_view(), name="ai-lesson-feedback"),
    path("tutor-chat/", views.TutorChatView.as_view(), name="ai-tutor-chat"),
    path("tutor-chat/history/", views.TutorChatHistoryView.as_view(), name="ai-tutor-chat-history"),
]
