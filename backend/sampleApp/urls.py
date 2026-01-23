from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

from . import api_views

router = DefaultRouter()
router.register(r"posts", api_views.PostViewSet)
router.register(r"users", api_views.UserViewSet)
router.register(r"comments", api_views.CommentViewSet)
router.register(r"profile", api_views.ProfileViewSet, basename="user_profile")

urlpatterns = [
    # API (router)
    path("api/", include(router.urls), name="api"),

    # Like (używane w web/mobilce)
    path("api/posts/<int:pk>/like/", api_views.post_like, name="post_like"),

    # JWT auth
    path("api/token/", TokenObtainPairView.as_view(), name="token_obtain_pair"),
    path("api/token/refresh/", TokenRefreshView.as_view(), name="token_refresh"),

    # Logout (blacklist refresh token)
    path("api/logout/", api_views.Logout.as_view(), name="logout"),
]
