from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as DjangoUserAdmin
from accounts.models import User, ActivityLog


@admin.register(User)
class UserAdmin(DjangoUserAdmin):
    list_display = ("username", "email", "first_name", "last_name", "role", "is_active_employee", "is_staff")
    list_filter = DjangoUserAdmin.list_filter + ("role", "is_active_employee")
    fieldsets = DjangoUserAdmin.fieldsets + (
        ("HR Info", {"fields": ("role", "phone", "job_title", "avatar", "is_active_employee")}),
    )
    add_fieldsets = DjangoUserAdmin.add_fieldsets + (
        ("HR Info", {"fields": ("role", "phone", "job_title")}),
    )


@admin.register(ActivityLog)
class ActivityLogAdmin(admin.ModelAdmin):
    list_display = ("action", "model_name", "user", "created_at")
    list_filter = ("action", "model_name")
    readonly_fields = ("created_at",)
