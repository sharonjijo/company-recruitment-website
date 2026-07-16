from django.contrib import admin
from dashboard.models import CompanySettings


@admin.register(CompanySettings)
class CompanySettingsAdmin(admin.ModelAdmin):
    list_display = ("company_name", "contact_email", "updated_at")
