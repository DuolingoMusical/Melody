from django.urls import path
from . import views

urlpatterns = [
    path("", views.CommunityListView.as_view(), name="community-list"),
    path("<int:pk>/", views.CommunityDetailView.as_view(), name="community-detail"),
    path("<int:pk>/join/", views.JoinCommunityView.as_view(), name="community-join"),
    path("achievements/", views.SharedAchievementListView.as_view(), name="shared-achievements"),
    path("achievements/share/", views.ShareAchievementView.as_view(), name="share-achievement"),
    # Social feed (posts, comments, likes)
    path("<int:pk>/feed/", views.CommunityFeedView.as_view(), name="community-feed"),
    path("<int:pk>/posts/", views.CreateCommunityPostView.as_view(), name="community-create-post"),
    path("<int:pk>/ranking/", views.CommunityRankingView.as_view(), name="community-ranking"),
    path("user/", views.UserCommunitiesView.as_view(), name="user-communities"),
    path("posts/<int:pk>/like/", views.LikePostView.as_view(), name="like-post"),
    path("posts/<int:pk>/comments/", views.PostCommentListView.as_view(), name="post-comments"),
]
