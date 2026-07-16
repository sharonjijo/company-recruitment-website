from django.db import models
from django.conf import settings


class NotificationType(models.TextChoices):
    NEW_APPLICATION = "new_application", "New Application"
    SYNC_SUCCESS = "sync_success", "Synchronization Successful"
    SYNC_FAILED = "sync_failed", "Synchronization Failed"
    INTERVIEW_SCHEDULED = "interview_scheduled", "Interview Scheduled"
    CANDIDATE_SHORTLISTED = "candidate_shortlisted", "Candidate Shortlisted"
    OFFER_ACCEPTED = "offer_accepted", "Offer Accepted"
    STATUS_CHANGED = "status_changed", "Status Changed"
    GENERAL = "general", "General"


class Notification(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, null=True, blank=True,
        related_name="notifications", help_text="Null = broadcast to all HR staff",
    )
    type = models.CharField(max_length=30, choices=NotificationType.choices, default=NotificationType.GENERAL)
    title = models.CharField(max_length=200)
    message = models.TextField(blank=True)
    link = models.CharField(max_length=255, blank=True)
    read = models.BooleanField(default=False)
    related_candidate = models.ForeignKey(
        "candidates.Candidate", on_delete=models.SET_NULL, null=True, blank=True, related_name="notifications"
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "Notification"
        verbose_name_plural = "Notifications"

    def __str__(self):
        return f"{self.title} ({self.type})"
