from django.contrib import admin
from departments.models import Department


@admin.register(Department)
class DepartmentAdmin(admin.ModelAdmin):
    list_display = ("name", "head", "is_active", "created_at")
    list_filter = ("is_active",)
    search_fields = ("name", "head")
