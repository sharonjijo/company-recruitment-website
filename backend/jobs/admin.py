from django.contrib import admin
from jobs.models import Job


@admin.register(Job)
class JobAdmin(admin.ModelAdmin):
    list_display = ("title", "department", "location", "employment_type", "status", "is_featured", "views", "posted_date")
    list_filter = ("status", "employment_type", "experience", "department", "is_featured")
    search_fields = ("title", "location", "skills_required")
    prepopulated_fields = {"slug": ("title",)}
