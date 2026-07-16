from django.contrib.auth.models import AbstractUser
from django.db import models
from django.utils.translation import gettext_lazy as _


class Role(models.TextChoices):
    HR_ADMIN = "hr_admin", "HR Admin"
    RECRUITER = "recruiter", "Recruiter"
    INTERVIEWER = "interviewer", "Interviewer"


class User(AbstractUser):
    """Custom user model with HR role support."""

    role = models.CharField(
        max_length=20,
        choices=Role.choices,
        default=Role.RECRUITER,
        verbose_name=_("Role"),
    )
    phone = models.CharField(max_length=30, blank=True, null=True, verbose_name=_("Phone"))
    avatar = models.ImageField(upload_to="avatars/", blank=True, null=True)
    job_title = models.CharField(max_length=120, blank=True, null=True)
    is_active_employee = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = _("User")
        verbose_name_plural = _("Users")

    def __str__(self):
        return f"{self.get_full_name() or self.username} ({self.get_role_display()})"

    @property
    def is_hr_admin(self):
        return self.role == Role.HR_ADMIN

    @property
    def is_recruiter(self):
        return self.role in (Role.HR_ADMIN, Role.RECRUITER)

    @property
    def is_interviewer(self):
        return self.role == Role.INTERVIEWER


class ActivityLog(models.Model):
    """Audit log of important actions."""

    ACTIONS = (
        ("create", "Create"),
        ("update", "Update"),
        ("delete", "Delete"),
        ("login", "Login"),
        ("logout", "Logout"),
        ("sync", "Sync"),
        ("status_change", "Status Change"),
    )

    user = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name="actions")
    action = models.CharField(max_length=20, choices=ACTIONS)
    model_name = models.CharField(max_length=50, blank=True)
    object_id = models.CharField(max_length=50, blank=True)
    description = models.TextField(blank=True)
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = _("Activity Log")
        verbose_name_plural = _("Activity Logs")

    def __str__(self):
        return f"{self.action} - {self.model_name} - {self.created_at}"
