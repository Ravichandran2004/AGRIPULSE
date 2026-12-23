from rest_framework import status, permissions, generics
from rest_framework.views import APIView
from rest_framework.decorators import api_view, permission_classes
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.exceptions import TokenError, InvalidToken
from django.db.models import Sum

from apps.common.responses import StandardResponse
from apps.authentication.serializers import (
    CustomTokenObtainPairSerializer,
    ChangePasswordSerializer,
    RegisterSerializer,
    UserSerializer
)
from apps.authentication.services import AuthService

@api_view(['GET'])
@permission_classes([permissions.AllowAny])
def public_platform_stats(request):
    """
    Public live metadata for landing and login hero telemetry (unauthenticated).
    """
    from apps.field.models import Field
    from apps.asset.models import Asset
    from apps.grower.models import Country, Grower
    total_area = Field.objects.aggregate(total=Sum('area_ha'))['total'] or 0
    total_assets = Asset.objects.count()
    countries_count = Country.objects.count()
    total_growers = Grower.objects.count()

    return StandardResponse(data={
        'cultivated_area_ha': float(total_area),
        'connected_fleet': total_assets,
        'countries_count': countries_count,
        'total_growers': total_growers
    })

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
        
        user = serializer.user
        from apps.audit.services import AuditLogService
        AuditLogService.log_action(
            user=user,
            action='LOGIN',
            module='Auth',
            description=f"User {user.email} logged in successfully."
        )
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
            
            from apps.audit.services import AuditLogService
            AuditLogService.log_action(
                user=request.user,
                action='LOGOUT',
                module='Auth',
                description=f"User {request.user.email} logged out successfully."
            )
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


class UserProfileView(generics.RetrieveUpdateAPIView):
    """
    API View to retrieve and update the authenticated user's profile details.
    """
    permission_classes = (permissions.IsAuthenticated,)
    serializer_class = UserSerializer

    def get_object(self):
        return self.request.user

    def retrieve(self, request, *args, **kwargs):
        instance = self.get_object()
        serializer = self.get_serializer(instance)
        return StandardResponse(data=serializer.data, status_code=status.HTTP_200_OK)

    def update(self, request, *args, **kwargs):
        partial = kwargs.pop('partial', False)
        instance = self.get_object()
        serializer = self.get_serializer(instance, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        self.perform_update(serializer)
        
        # Log UPDATE audit action on profile update
        from apps.audit.services import AuditLogService
        AuditLogService.log_action(
            user=instance,
            action='UPDATE',
            module='Auth',
            record_id=instance.id,
            description="User updated their profile details."
        )
        return StandardResponse(data=serializer.data, status_code=status.HTTP_200_OK)
