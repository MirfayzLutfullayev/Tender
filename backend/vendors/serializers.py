from rest_framework import serializers

from users.serializers import OrganizationSerializer
from users.models import Organization
from .models import VendorProfile, VendorProduct, VendorReview, VendorHistory


class VendorProductSerializer(serializers.ModelSerializer):
    class Meta:
        model = VendorProduct
        fields = ['id', 'name', 'price_range', 'description']


class VendorReviewSerializer(serializers.ModelSerializer):
    class Meta:
        model = VendorReview
        fields = ['id', 'author', 'stars', 'text', 'date']


class VendorHistorySerializer(serializers.ModelSerializer):
    class Meta:
        model = VendorHistory
        fields = ['id', 'contract_no', 'date', 'sum', 'customer_name',
                  'subject', 'status', 'rating']


class VendorProfileSerializer(serializers.ModelSerializer):
    organization = OrganizationSerializer(read_only=True)
    products     = VendorProductSerializer(many=True, read_only=True)
    reviews      = VendorReviewSerializer(many=True, read_only=True)
    history      = VendorHistorySerializer(many=True, read_only=True)

    class Meta:
        model = VendorProfile
        fields = [
            'id', 'organization', 'sector', 'rating',
            'contracts_done', 'completion_rate',
            'quality_score', 'communication_score',
            'is_verified', 'products', 'reviews', 'history',
            'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class VendorListSerializer(serializers.ModelSerializer):
    """Ro'yxat uchun yengillashtirilgan."""
    organization = OrganizationSerializer(read_only=True)

    class Meta:
        model = VendorProfile
        fields = ['id', 'organization', 'sector', 'rating',
                  'contracts_done', 'completion_rate',
                  'quality_score', 'is_verified']


class VendorRegisterSerializer(serializers.Serializer):
    """Yangi sotuvchi tashkilotni reestrga qo'shish."""
    name        = serializers.CharField()
    stir        = serializers.CharField()
    address     = serializers.CharField()
    region      = serializers.CharField(required=False, default='')
    director    = serializers.CharField()
    sector      = serializers.ChoiceField(choices=VendorProfile.Sector.choices)
    products    = serializers.ListField(
        child=serializers.CharField(),
        help_text='Tovar/xizmatlar nomlari ro\'yxati',
        required=False, default=list,
    )
    phone       = serializers.CharField(required=False, default='')
    email       = serializers.EmailField(required=False, default='')

    def create(self, validated):
        org = Organization.objects.create(
            name=validated['name'],
            stir=validated['stir'],
            org_type=Organization.Type.SELLER,
            legal_type='MChJ',
            address=validated['address'],
            region=validated.get('region', ''),
            director=validated['director'],
            phone=validated.get('phone', ''),
            email=validated.get('email', ''),
        )
        vendor = VendorProfile.objects.create(
            organization=org, sector=validated['sector'], is_verified=False,
        )
        for product_name in validated.get('products', []):
            VendorProduct.objects.create(vendor=vendor, name=product_name)
        return vendor
