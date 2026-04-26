from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenRefreshView

from .views import LoginView, RegisterView, UserViewSet, OrganizationViewSet


router = DefaultRouter()
router.register(r'register',      RegisterView,       basename='register')
router.register(r'users',         UserViewSet)
router.register(r'organizations', OrganizationViewSet)


urlpatterns = [
    path('login/',   LoginView.as_view(),        name='login'),
    path('refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('', include(router.urls)),
]
