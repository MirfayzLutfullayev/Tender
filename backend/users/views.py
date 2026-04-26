from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from django.contrib.auth import get_user_model

from .models import Organization
from .serializers import (
    OrganizationSerializer, UserSerializer,
    RegisterSerializer, TokenSerializer,
)

User = get_user_model()


class LoginView(TokenObtainPairView):
    serializer_class = TokenSerializer


class RegisterView(viewsets.GenericViewSet):
    """Yangi foydalanuvchi ro'yxatdan o'tkazish (admin ham, oddiy foydalanuvchi ham)."""
    serializer_class   = RegisterSerializer
    permission_classes = [permissions.AllowAny]

    def create(self, request):
        ser = self.get_serializer(data=request.data)
        ser.is_valid(raise_exception=True)
        user = ser.save()
        return Response(UserSerializer(user).data, status=status.HTTP_201_CREATED)


class UserViewSet(viewsets.ModelViewSet):
    queryset = User.objects.select_related('organization').all()
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]
    filterset_fields = ['role', 'organization']
    search_fields = ['username', 'full_name', 'email']

    @action(detail=False, methods=['get'])
    def me(self, request):
        return Response(UserSerializer(request.user).data)


class OrganizationViewSet(viewsets.ModelViewSet):
    queryset = Organization.objects.all()
    serializer_class = OrganizationSerializer
    permission_classes = [permissions.IsAuthenticated]
    filterset_fields = ['org_type', 'region']
    search_fields = ['name', 'stir', 'short_name']
