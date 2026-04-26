from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response

from .models import VendorProfile, VendorProduct, VendorReview, VendorHistory
from .serializers import (
    VendorProfileSerializer, VendorListSerializer,
    VendorRegisterSerializer, VendorProductSerializer,
    VendorReviewSerializer, VendorHistorySerializer,
)


class VendorViewSet(viewsets.ReadOnlyModelViewSet):
    """Sotuvchilar reestri — ko'rish va qidiruv."""
    queryset = VendorProfile.objects.select_related('organization') \
                                      .prefetch_related('products', 'reviews', 'history')
    permission_classes = [permissions.IsAuthenticated]
    filterset_fields = ['sector', 'is_verified']
    search_fields = [
        'organization__name', 'organization__stir',
        'organization__region', 'products__name',
    ]
    ordering_fields = ['rating', 'contracts_done', 'completion_rate',
                       'organization__name']
    ordering = ['-rating']

    def get_serializer_class(self):
        if self.action == 'list':
            return VendorListSerializer
        return VendorProfileSerializer

    @action(detail=False, methods=['post'],
            permission_classes=[permissions.IsAuthenticated],
            serializer_class=VendorRegisterSerializer)
    def register(self, request):
        """Yangi sotuvchi tashkilotni reestrga qo'shish (modal forma)."""
        ser = VendorRegisterSerializer(data=request.data)
        ser.is_valid(raise_exception=True)
        vendor = ser.save()
        return Response(VendorProfileSerializer(vendor).data,
                        status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['get'])
    def products(self, request, pk=None):
        return Response(VendorProductSerializer(
            self.get_object().products.all(), many=True).data)

    @action(detail=True, methods=['get'])
    def reviews(self, request, pk=None):
        return Response(VendorReviewSerializer(
            self.get_object().reviews.all(), many=True).data)

    @action(detail=True, methods=['get'])
    def history(self, request, pk=None):
        return Response(VendorHistorySerializer(
            self.get_object().history.all(), many=True).data)
