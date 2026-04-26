from django.contrib import admin

from .models import VendorProfile, VendorProduct, VendorReview, VendorHistory


class VendorProductInline(admin.TabularInline):
    model = VendorProduct
    extra = 1


class VendorReviewInline(admin.TabularInline):
    model = VendorReview
    extra = 0


class VendorHistoryInline(admin.TabularInline):
    model = VendorHistory
    extra = 0


@admin.register(VendorProfile)
class VendorProfileAdmin(admin.ModelAdmin):
    list_display = ('organization', 'sector', 'rating', 'contracts_done',
                    'completion_rate', 'is_verified')
    list_filter = ('sector', 'is_verified')
    search_fields = ('organization__name', 'organization__stir')
    inlines = [VendorProductInline, VendorReviewInline, VendorHistoryInline]
