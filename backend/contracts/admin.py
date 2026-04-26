from django.contrib import admin

from .models import Contract, Milestone, Document


class MilestoneInline(admin.TabularInline):
    model = Milestone
    extra = 0


class DocumentInline(admin.TabularInline):
    model = Document
    extra = 0


@admin.register(Contract)
class ContractAdmin(admin.ModelAdmin):
    list_display = ('no', 'subject', 'customer', 'executor',
                    'sum', 'stage', 'progress', 'delayed')
    list_filter = ('stage', 'delayed')
    search_fields = ('no', 'subject', 'customer__name')
    inlines = [MilestoneInline, DocumentInline]
