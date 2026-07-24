from rest_framework import status, permissions, generics
from rest_framework.views import APIView
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.exceptions import TokenError, InvalidToken

from apps.common.responses import StandardResponse
from apps.authentication.serializers import (
    CustomTokenObtainPairSerializer,
    ChangePasswordSerializer,
    RegisterSerializer,
    UserSerializer
)
from apps.authentication.services import AuthService

class RegisterView(generics.CreateAPIView):
    """
    API endpoint to register a new user in the agricultural portal.
    """
    permission_classes = (permissions.AllowAny,)
    serializer_class = RegisterSerializer

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        return StandardResponse(
            data=UserSerializer(user).data,
            status_code=status.HTTP_201_CREATED
        )

class CustomTokenObtainPairView(TokenObtainPairView):
    """
    Login endpoint utilizing JWT Bearer authenticating emails.
    """
    serializer_class = CustomTokenObtainPairSerializer

    def post(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        try:
            serializer.is_valid(raise_exception=True)
        except TokenError as e:
            raise InvalidToken(e.args[0])
        return StandardResponse(data=serializer.validated_data, status_code=status.HTTP_200_OK)

class CustomTokenRefreshView(TokenRefreshView):
    """
    Refresh JWT access token by key rotation.
    """
    def post(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        try:
            serializer.is_valid(raise_exception=True)
        except TokenError as e:
            raise InvalidToken(e.args[0])
        return StandardResponse(data=serializer.validated_data, status_code=status.HTTP_200_OK)

class LogoutView(APIView):
    """
    Blacklist the refresh token to terminate session auth.
    """
    permission_classes = (permissions.IsAuthenticated,)

    def post(self, request):
        refresh_token = request.data.get("refresh")
        if not refresh_token:
            return StandardResponse(error="Refresh token is required.", status_code=status.HTTP_400_BAD_REQUEST)
        
        try:
            token = RefreshToken(refresh_token)
            token.blacklist()
            return StandardResponse(data={"message": "Successfully logged out."}, status_code=status.HTTP_200_OK)
        except TokenError:
            return StandardResponse(error="Token is invalid or already blacklisted.", status_code=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            return StandardResponse(error=str(e), status_code=status.HTTP_400_BAD_REQUEST)

class ChangePasswordView(generics.GenericAPIView):
    """
    Allows authenticated users to change their password securely.
    """
    permission_classes = (permissions.IsAuthenticated,)
    serializer_class = ChangePasswordSerializer

    def post(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        AuthService.change_password(
            user=request.user,
            old_password=serializer.validated_data['old_password'],
            new_password=serializer.validated_data['new_password']
        )
        return StandardResponse(data={"message": "Password changed successfully."}, status_code=status.HTTP_200_OK)
