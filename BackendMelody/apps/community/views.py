from rest_framework import generics, status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAdminUser, IsAuthenticated
from django.shortcuts import get_object_or_404
from .models import Community, CommunityMember, SharedAchievement, CommunityPost, CommunityPostComment
from .serializers import (
    CommunitySerializer, SharedAchievementSerializer,
    CommunityPostSerializer, CommunityPostCommentSerializer,
)


class CommunityListView(generics.ListAPIView):
    """HU-019, HU-026: List active communities."""
    serializer_class = CommunitySerializer
    queryset = Community.objects.filter(is_active=True)


class CommunityDetailView(generics.RetrieveAPIView):
    serializer_class = CommunitySerializer
    queryset = Community.objects.filter(is_active=True)


class JoinCommunityView(APIView):
    """HU-019: Join a community."""
    def post(self, request, pk):
        try:
            community = Community.objects.get(pk=pk, is_active=True)
        except Community.DoesNotExist:
            return Response({"detail": "Comunidad no encontrada."}, status=404)
        _, created = CommunityMember.objects.get_or_create(user=request.user, community=community)
        if created:
            community.member_count += 1
            community.save(update_fields=["member_count"])
            return Response({"detail": f"Te uniste a {community.name} 🎉", "external_url": community.external_url})
        return Response({"detail": "Ya eres miembro de esta comunidad."})


class SharedAchievementListView(generics.ListAPIView):
    """HU-018: List shared achievements from the community."""
    serializer_class = SharedAchievementSerializer
    queryset = SharedAchievement.objects.all().order_by("-created_at")[:50]


class ShareAchievementView(APIView):
    """HU-018: Share a badge/achievement."""
    def post(self, request):
        from apps.gamification.models import Badge
        message = request.data.get("message", "")
        badge_id = request.data.get("badge_id")
        badge = Badge.objects.filter(id=badge_id).first() if badge_id else None
        shared = SharedAchievement.objects.create(
            user=request.user, badge=badge, message=message
        )
        return Response(SharedAchievementSerializer(shared).data, status=201)


class CommunityFeedView(generics.ListAPIView):
    """List posts from a specific community (feed)."""
    serializer_class = CommunityPostSerializer

    def get_queryset(self):
        return CommunityPost.objects.filter(community_id=self.kwargs["pk"]).order_by("-created_at")[:50]

    def get_serializer_context(self):
        ctx = super().get_serializer_context()
        ctx["request"] = self.request
        return ctx


class CreateCommunityPostView(APIView):
    """Create a post in a community."""
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        from apps.gamification.models import Badge
        community = get_object_or_404(Community, pk=pk)
        if not CommunityMember.objects.filter(user=request.user, community=community).exists():
            return Response({"detail": "Debes ser miembro de la comunidad para publicar."}, status=403)
        content = request.data.get("content", "")
        badge_id = request.data.get("badge_id")
        badge = Badge.objects.filter(id=badge_id).first() if badge_id else None
        post = CommunityPost.objects.create(
            community=community, user=request.user, badge=badge, content=content
        )
        return Response(CommunityPostSerializer(post, context={"request": request}).data, status=201)


class LikePostView(APIView):
    """Toggle like on a community post."""
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        post = get_object_or_404(CommunityPost, pk=pk)
        if post.liked_by.filter(id=request.user.id).exists():
            post.liked_by.remove(request.user)
            has_liked = False
        else:
            post.liked_by.add(request.user)
            has_liked = True
        return Response({"likes": post.liked_by.count(), "has_liked": has_liked})


class PostCommentListView(APIView):
    """List and create comments on a post."""
    permission_classes = [IsAuthenticated]

    def get(self, request, pk):
        post = get_object_or_404(CommunityPost, pk=pk)
        comments = CommunityPostComment.objects.filter(post=post)
        return Response(CommunityPostCommentSerializer(comments, many=True).data)

    def post(self, request, pk):
        post = get_object_or_404(CommunityPost, pk=pk)
        content = request.data.get("content", "")
        if not content.strip():
            return Response({"detail": "El comentario no puede estar vacío."}, status=400)
        comment = CommunityPostComment.objects.create(post=post, user=request.user, content=content)
        return Response(CommunityPostCommentSerializer(comment).data, status=201)


class CommunityRankingView(APIView):
    """Weekly ranking filtered by community members."""
    permission_classes = [IsAuthenticated]

    def get(self, request, pk):
        from apps.gamification.models import Ranking
        from apps.gamification.services import compute_weekly_ranking
        community = get_object_or_404(Community, pk=pk)
        week_start, _ = compute_weekly_ranking()
        members_ids = CommunityMember.objects.filter(community=community).values_list("user_id", flat=True)
        rankings = list(
            Ranking.objects.filter(week_start=week_start, user_id__in=members_ids)
            .select_related("user", "user__instrument")
            .order_by("-xp_earned")[:20]
        )
        result = []
        for idx, r in enumerate(rankings):
            u = r.user
            result.append({
                "position": idx + 1,
                "user_id": u.id, "user_name": u.name,
                "level": u.level, "xp": r.xp_earned, "streak": u.streak,
                "instrument": str(u.instrument) if u.instrument else None,
                "lessons_completed": r.lessons_completed,
                "is_current_user": u.id == request.user.id,
            })
        return Response(result)


class UserCommunitiesView(generics.ListAPIView):
    """List communities the current user belongs to."""
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return CommunityMember.objects.filter(user=self.request.user).select_related("community")

    def list(self, request, *args, **kwargs):
        memberships = self.get_queryset()
        return Response([{
            "community_id": m.community_id, "name": m.community.name,
            "icon": m.community.icon, "joined_at": m.joined_at,
            "external_url": m.community.external_url,
        } for m in memberships])


class CommunityAdminView(generics.ListCreateAPIView):
    """HU-026: Admin manage communities."""
    serializer_class = CommunitySerializer
    queryset = Community.objects.all()
    permission_classes = [IsAdminUser]


class CommunityAdminDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = CommunitySerializer
    queryset = Community.objects.all()
    permission_classes = [IsAdminUser]
