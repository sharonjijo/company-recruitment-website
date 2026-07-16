from django.contrib.auth import login, logout
from django.middleware.csrf import get_token
from django.views.decorators.csrf import ensure_csrf_cookie
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from django.contrib.auth import authenticate

from accounts.models import ActivityLog, User
from accounts.permissions import IsHRAdmin, IsHRStaff
from accounts.serializers import (
    ChangePasswordSerializer,
    LoginSerializer,
    RegisterSerializer,
    UserSerializer,
)


@api_view(["GET"])
@permission_classes([AllowAny])
@ensure_csrf_cookie
def get_csrf_token(request):
    return Response({"csrfToken": get_token(request)})


@api_view(["POST"])
@permission_classes([AllowAny])
def login_view(request):
    serializer = LoginSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    identifier = serializer.validated_data["username"]
    password = serializer.validated_data["password"]

    from django.contrib.auth import get_user_model

    User = get_user_model()
    user = None
    # Accept either username or email as the login identifier.
    if User.objects.filter(username=identifier).exists():
        user = authenticate(username=identifier, password=password)
    elif User.objects.filter(email=identifier).exists():
        user_obj = User.objects.get(email=identifier)
        user = authenticate(username=user_obj.username, password=password)

    if not user:
        return Response({"detail": "Invalid credentials."}, status=status.HTTP_401_UNAUTHORIZED)
    if not user.is_active:
        return Response({"detail": "Account is disabled."}, status=status.HTTP_403_FORBIDDEN)
    login(request, user)
    ActivityLog.objects.create(user=user, action="login", description="Logged in to HR dashboard")
    return Response(UserSerializer(user).data)


@api_view(["POST"])
def logout_view(request):
    if request.user.is_authenticated:
        ActivityLog.objects.create(user=request.user, action="logout", description="Logged out")
    logout(request)
    return Response({"detail": "Logged out."})


@api_view(["GET"])
def current_user(request):
    if not request.user.is_authenticated:
        return Response({"detail": "Not authenticated."}, status=status.HTTP_401_UNAUTHORIZED)
    return Response(UserSerializer(request.user).data)


@api_view(["POST"])
@permission_classes([IsHRAdmin])
def register_view(request):
    serializer = RegisterSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    user = serializer.save()
    return Response(UserSerializer(user).data, status=status.HTTP_201_CREATED)


@api_view(["POST"])
def change_password(request):
    serializer = ChangePasswordSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    user = request.user
    if not user.check_password(serializer.validated_data["old_password"]):
        return Response({"old_password": ["Wrong password."]}, status=status.HTTP_400_BAD_REQUEST)
    user.set_password(serializer.validated_data["new_password"])
    user.save()
    return Response({"detail": "Password updated."})


@api_view(["GET"])
@permission_classes([IsHRStaff])
def user_list(request):
    users = User.objects.all()
    return Response(UserSerializer(users, many=True).data)
