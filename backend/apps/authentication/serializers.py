from rest_framework import serializers
from django.contrib.auth import get_user_model
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from apps.authentication.models import UserPreference

User = get_user_model()

class UserPreferenceSerializer(serializers.ModelSerializer):
    """
    Serializer for UserPreference model.
    """
    class Meta:
        model = UserPreference
        fields = (
            'phone_number', 'department', 'job_title', 'timezone',
            'default_unit', 'date_format', 'auto_refresh',
            'email_notifications', 'yield_alerts', 'security_alerts', 'theme'
        )

class UserSerializer(serializers.ModelSerializer):
    """
    Standard serializer for User model representation with linked preferences.
    """
    preferences = UserPreferenceSerializer(required=False)

    class Meta:
        model = User
        fields = ('id', 'email', 'username', 'first_name', 'last_name', 'role', 'is_staff', 'created_at', 'preferences')
        read_only_fields = ('id', 'role', 'is_staff', 'created_at')

    def to_representation(self, instance):
        # Auto-create preferences if not present
        if not hasattr(instance, 'preferences'):
            UserPreference.objects.get_or_create(user=instance)
        return super().to_representation(instance)

    def update(self, instance, validated_data):
        prefs_data = validated_data.pop('preferences', None)
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()

        if prefs_data is not None:
            pref, _ = UserPreference.objects.get_or_create(user=instance)
            for attr, value in prefs_data.items():
                setattr(pref, attr, value)
            pref.save()
        return instance

class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    """
    Customizing Simple JWT Token Obtain serializer to output additional user metadata.
    """
    def validate(self, attrs):
        data = super().validate(attrs)
        # Add user details to response
        data['user'] = UserSerializer(self.user).data
        return data

class ChangePasswordSerializer(serializers.Serializer):
    """
    Serializer for Change Password API validation.
    """
    old_password = serializers.CharField(required=True, write_only=True)
    new_password = serializers.CharField(required=True, write_only=True)
    confirm_password = serializers.CharField(required=True, write_only=True)

    def validate(self, data):
        if data['new_password'] != data['confirm_password']:
            raise serializers.ValidationError({"confirm_password": "New passwords do not match."})
        if data['new_password'] == data['old_password']:
            raise serializers.ValidationError({"new_password": "New password must be different from the old password."})
        return data

class RegisterSerializer(serializers.ModelSerializer):
    """
    Serializer to register a new user in the system.
    """
    password = serializers.CharField(write_only=True, required=True)
    confirm_password = serializers.CharField(write_only=True, required=True)
    role = serializers.ChoiceField(choices=User.ROLE_CHOICES, default='VIEWER', required=False)

    class Meta:
        model = User
        fields = ('email', 'username', 'password', 'confirm_password', 'first_name', 'last_name', 'role')

    def validate(self, data):
        if data['password'] != data['confirm_password']:
            raise serializers.ValidationError({"confirm_password": "Passwords do not match."})
        if User.objects.filter(email=data['email']).exists():
            raise serializers.ValidationError({"email": "A user with this email already exists."})
        if User.objects.filter(username=data['username']).exists():
            raise serializers.ValidationError({"username": "A user with this username already exists."})
        return data

    def create(self, validated_data):
        validated_data.pop('confirm_password')
        password = validated_data.pop('password')
        role = validated_data.pop('role', 'VIEWER')
        user = User.objects.create_user(**validated_data)
        user.role = role
        if role in ['ADMIN', 'MANAGER']:
            user.is_staff = True
        if role == 'ADMIN':
            user.is_superuser = True
        user.set_password(password)
        user.save()
        return user
