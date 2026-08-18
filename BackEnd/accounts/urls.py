from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView

from .views import MyTokenObtainPairView, UserListAPIView, RegisterUserAPIView


urlpatterns = [
    path("login/", MyTokenObtainPairView.as_view(), name="token-obtain-pair"),
    path("refresh/", TokenRefreshView.as_view(), name="token-refresh"),
    path("users/", UserListAPIView.as_view(), name="user-list"),
    path("register/", RegisterUserAPIView.as_view(), name="register-user"),
]