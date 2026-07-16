from django.contrib import admin
from externalsites.models import ExternalSite


@admin.register(ExternalSite)
class ExternalSiteAdmin(admin.ModelAdmin):
    list_display = ("name", "company_id", "source_website", "is_active", "created_at")
    search_fields = ("name", "company_id", "source_website")
    readonly_fields = ("company_id", "created_at")
