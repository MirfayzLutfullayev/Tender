from django.contrib import admin
from django.contrib.auth.admin import UserAdmin

from .models import User, Organization


@admin.register(Organization)
class OrganizationAdmin(admin.ModelAdmin):
    list_display = ('name', 'stir', 'org_type', 'region', 'phone')
    list_filter = ('org_type', 'region')
    search_fields = ('name', 'stir', 'short_name')


@admin.register(User)
class UserCustomAdmin(UserAdmin):
    list_display = ('username', 'full_name', 'role', 'organization', 'is_active')
    list_filter = ('role', 'is_active')
    search_fields = ('username', 'full_name', 'email')
    fieldsets = UserAdmin.fieldsets + (
        ('Tendertrack', {'fields': ('role', 'full_name', 'phone', 'position', 'organization')}),
    )
