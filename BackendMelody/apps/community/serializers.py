from rest_framework import serializers
from .models import Community, CommunityMember, SharedAchievement, CommunityPost, CommunityPostComment


class CommunitySerializer(serializers.ModelSerializer):
    instrument_name = serializers.CharField(source="instrument.name", read_only=True, allow_null=True)

    class Meta:
        model = Community
        fields = ["id", "name", "description", "instrument", "instrument_name",
                  "icon", "external_url", "member_count", "is_active", "created_at"]


class SharedAchievementSerializer(serializers.ModelSerializer):
    user_name = serializers.CharField(source="user.name", read_only=True)
    badge_icon = serializers.CharField(source="badge.icon", read_only=True, allow_null=True)
    badge_name = serializers.CharField(source="badge.name", read_only=True, allow_null=True)

    class Meta:
        model = SharedAchievement
        fields = ["id", "user_name", "badge_icon", "badge_name", "message", "likes", "created_at"]


class CommunityPostSerializer(serializers.ModelSerializer):
    user_name = serializers.CharField(source="user.name", read_only=True)
    badge_icon = serializers.CharField(source="badge.icon", read_only=True, allow_null=True)
    badge_name = serializers.CharField(source="badge.name", read_only=True, allow_null=True)
    likes = serializers.SerializerMethodField()
    has_liked = serializers.SerializerMethodField()
    comments_count = serializers.SerializerMethodField()

    class Meta:
        model = CommunityPost
        fields = ["id", "community", "user_name", "badge", "badge_icon", "badge_name",
                  "content", "likes", "has_liked", "comments_count", "created_at"]
        read_only_fields = ["user_name", "likes", "has_liked", "comments_count"]

    def get_likes(self, obj):
        return obj.liked_by.count()

    def get_has_liked(self, obj):
        request = self.context.get("request")
        if request and request.user.is_authenticated:
            return obj.liked_by.filter(id=request.user.id).exists()
        return False

    def get_comments_count(self, obj):
        return obj.comments.count()


class CommunityPostCommentSerializer(serializers.ModelSerializer):
    user_name = serializers.CharField(source="user.name", read_only=True)

    class Meta:
        model = CommunityPostComment
        fields = ["id", "post", "user_name", "content", "created_at"]
        read_only_fields = ["user_name"]
