"""AI alohida endpoints — frontend dan to'g'ridan-to'g'ri chaqirish uchun."""
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from vendors.models import VendorProfile
from .matching import match_vendors_for_request, keyword_score
from .analysis import detect_price_anomaly, analyze_tender_terms, detect_conflict_of_interest
from .openai_client import is_available


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def health(request):
    return Response({
        'openai_available': is_available(),
        'mode': 'openai' if is_available() else 'fallback (keyword)',
    })


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def match_vendors(request):
    """So'rovni saqlamasdan, faqat tahlil qilib mos sotuvchilarni qaytarish.

    Request body: {
        "product_name": "...",
        "description": "...",
        "qty": 1, "unit": "dona",
        "budget_min": 100000000, "budget_max": 500000000,
        "deadline": "2026-08-15",
        "technical_specs": "...",
        "top_n": 8
    }
    """
    class _FakeReq:
        product_name    = request.data.get('product_name', '')
        description     = request.data.get('description', '')
        technical_specs = request.data.get('technical_specs', '')
    top_n = int(request.data.get('top_n', 8))
    matches = match_vendors_for_request(_FakeReq(), top_n=top_n)

    # Vendor ma'lumotlarini ham qaytaramiz
    ids = [m['vendor_id'] for m in matches]
    vendors = {v.id: v for v in VendorProfile.objects.filter(id__in=ids)
                                                       .select_related('organization')
                                                       .prefetch_related('products')}
    enriched = []
    for m in matches:
        v = vendors.get(m['vendor_id'])
        if not v:
            continue
        enriched.append({
            **m,
            'vendor': {
                'id': v.id,
                'name': v.organization.name,
                'sector': v.sector,
                'sector_label': v.get_sector_display(),
                'region': v.organization.region,
                'rating': float(v.rating),
                'completion_rate': v.completion_rate,
                'contracts_done': v.contracts_done,
                'phone': v.organization.phone,
                'products': [p.name for p in v.products.all()],
            },
        })
    return Response({
        'mode': 'openai' if is_available() else 'fallback',
        'matches': enriched,
    })


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def analyze_price(request):
    values = request.data.get('values', [])
    threshold = float(request.data.get('threshold', 0.20))
    return Response(detect_price_anomaly(values, threshold))


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def analyze_terms(request):
    terms = request.data.get('terms', '')
    vendors_count = int(request.data.get('vendors_count', 0)) or VendorProfile.objects.count()
    return Response(analyze_tender_terms(terms, vendors_count))


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def check_conflict(request):
    buyer    = request.data.get('buyer_director', '')
    vendor   = request.data.get('vendor_director', '')
    context  = request.data.get('context', '')
    return Response(detect_conflict_of_interest(buyer, vendor, context))
