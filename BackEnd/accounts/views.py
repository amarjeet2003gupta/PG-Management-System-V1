from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.views import TokenObtainPairView

from .serializers import MyTokenObtainPairSerializer, UserSerializer, RegisterUserSerializer
from .models import User


class MyTokenObtainPairView(TokenObtainPairView):
    serializer_class = MyTokenObtainPairSerializer


class UserListAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if request.user.role != "admin":
            return Response(
                {"error": "Only admin can view users"},
                status=403
            )
        
        users = User.objects.all()
        serializer = UserSerializer(users, many=True)

        return Response(serializer.data)

class RegisterUserAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        if request.user.role != "admin":
            return Response(
                {"error": "Only admin can create users"},
                status=403
            )

        serializer = RegisterUserSerializer(data = request.data)

        if serializer.is_valid():
            user = serializer.save()

            return Response(
                {
                    "message": "User created Successfully",
                    "user": UserSerializer(user).data,
                },
                status=201
            )

        return Response(serializer.errors, status=400)