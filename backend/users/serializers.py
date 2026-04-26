from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from django.contrib.auth import get_user_model

from .models import Organization

User = get_user_model()


class OrganizationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Organization
        fields = [
            'id', 'name', 'short_name', 'stir', 'legal_type', 'org_type',
            'address', 'region', 'phone', 'email', 'website', 'director',
            'created_at',
        ]
        read_only_fields = ['id', 'created_at']


class UserSerializer(serializers.ModelSerializer):
    organization = OrganizationSerializer(read_only=True)
    organization_id = serializers.PrimaryKeyRelatedField(
        queryset=Organization.objects.all(), source='organization',
        write_only=True, required=False, allow_null=True,
    )

    class Meta:
        model = User
        fields = [
            'id', 'username', 'email', 'role', 'full_name', 'phone',
            'position', 'organization', 'organization_id', 'is_active',
        ]
        read_only_fields = ['id', 'is_active']


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=6)
    organization_id = serializers.PrimaryKeyRelatedField(
        queryset=Organization.objects.all(), source='organization',
        required=False, allow_null=True,
    )

    class Meta:
        model = User
        fields = ['username', 'email', 'password', 'role', 'full_name',
                  'phone', 'position', 'organization_id']

    def create(self, validated):
        password = validated.pop('password')
        user = User(**validated)
        user.set_password(password)
        user.save()
        return user


class TokenSerializer(TokenObtainPairSerializer):
    """JWT token + foydalanuvchi ma'lumotlari."""

    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        token['role'] = user.role
        token['full_name'] = user.full_name
        return token

    def validate(self, attrs):
        data = super().validate(attrs)
        data['user'] = UserSerializer(self.user).data
        return data
