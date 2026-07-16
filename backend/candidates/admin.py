from django.contrib import admin
from candidates.models import Candidate


@admin.register(Candidate)
class CandidateAdmin(admin.ModelAdmin):
    list_display = ("full_name", "email", "applying_job", "status", "sync_status", "rms_id", "applied_at")
    list_filter = ("status", "sync_status", "source", "applying_job__department")
    search_fields = ("first_name", "last_name", "email", "phone", "unique_id")
    readonly_fields = ("uuid", "unique_id", "rms_id")
    filter_horizontal = ("assigned_recruiters",)
