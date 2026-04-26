from django.contrib import admin

from .models import ProcurementRequest, RequestResponse, AIAlert


class RequestResponseInline(admin.TabularInline):
    model = RequestResponse
    extra = 0
    readonly_fields = ('match_score', 'sent_at', 'responded_at')


@admin.register(ProcurementRequest)
class ProcurementRequestAdmin(admin.ModelAdmin):
    list_display = ('no', 'product_name', 'buyer', 'status',
                    'budget_min', 'budget_max', 'deadline', 'created_at')
    list_filter = ('status', 'urgency')
    search_fields = ('no', 'product_name', 'description')
    inlines = [RequestResponseInline]


@admin.register(RequestResponse)
class RequestResponseAdmin(admin.ModelAdmin):
    list_display = ('request', 'vendor', 'status',
                    'match_score', 'proposed_price', 'sent_at')
    list_filter = ('status',)


@admin.register(AIAlert)
class AIAlertAdmin(admin.ModelAdmin):
    list_display = ('type', 'level', 'contract', 'confidence',
                    'detected_at', 'is_resolved')
    list_filter = ('level', 'type', 'is_resolved')
