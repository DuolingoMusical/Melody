from rest_framework import serializers
from .models import AIAnalysis, UserRecommendation, LessonFeedback, TutorChatMessage


class AIAnalysisSerializer(serializers.ModelSerializer):
    class Meta:
        model = AIAnalysis
        fields = [
            "id", "analysis_type", "accuracy_score", "pitch_accuracy",
            "rhythm_accuracy", "detected_notes", "strengths", "weaknesses",
            "recommendations", "feedback_text", "processing_time_ms", "analyzed_at",
            "detected_instrument", "instrument_confidence", "pitch_confidence",
        ]


class RecommendationSerializer(serializers.ModelSerializer):
    lesson_title = serializers.CharField(source="lesson.title", read_only=True, allow_null=True)
    exercise_title = serializers.CharField(source="exercise.title", read_only=True, allow_null=True)

    class Meta:
        model = UserRecommendation
        fields = ["id", "lesson", "lesson_title", "exercise", "exercise_title", "reason", "priority", "is_seen", "created_at"]


class LessonFeedbackSerializer(serializers.ModelSerializer):
    class Meta:
        model = LessonFeedback
        fields = ["id", "lesson", "feedback_type", "created_at"]


class TutorChatSerializer(serializers.Serializer):
    message = serializers.CharField(max_length=1000)
    history = serializers.ListField(child=serializers.DictField(), required=False, default=list)


class TutorChatMessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = TutorChatMessage
        fields = ["id", "role", "text", "created_at"]
