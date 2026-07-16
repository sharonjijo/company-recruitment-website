from django.contrib import admin
from interviews.models import Interview


@admin.register(Interview)
class InterviewAdmin(admin.ModelAdmin):
    list_display = ("candidate", "interviewer", "interview_type", "scheduled_at", "status")
    list_filter = ("status", "interview_type", "scheduled_at")
    search_fields = ("candidate__first_name", "candidate__last_name")
