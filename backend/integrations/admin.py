from django.contrib import admin
from integrations.models import RMSConfig, SyncLog


@admin.register(RMSConfig)
class RMSConfigAdmin(admin.ModelAdmin):
    list_display = ("name", "rms_url", "is_connected", "total_synced", "failed_sync", "last_sync")
    readonly_fields = ("is_connected", "last_sync", "last_sync_status", "total_synced", "failed_sync")


@admin.register(SyncLog)
class SyncLogAdmin(admin.ModelAdmin):
    list_display = ("candidate", "action", "status", "rms_id", "created_at")
    list_filter = ("status", "action")
    search_fields = ("candidate__first_name", "candidate__last_name")
