from django.db import models


class RMSConfig(models.Model):
    name = models.CharField(max_length=120, default="Default RMS")
    rms_url = models.URLField(blank=True, help_text="Base URL of the Recruitment Management Software")
    company_id = models.CharField(max_length=120, blank=True)
    client_id = models.CharField(max_length=200, blank=True)
    client_secret = models.CharField(max_length=400, blank=True)
    sync_token = models.CharField(max_length=400, blank=True, help_text="Synchronization token, if applicable")
    is_connected = models.BooleanField(default=False)
    last_sync = models.DateTimeField(null=True, blank=True)
    last_sync_status = models.CharField(max_length=20, blank=True)
    total_synced = models.PositiveIntegerField(default=0)
    failed_sync = models.PositiveIntegerField(default=0)
    auto_sync = models.BooleanField(default=True, help_text="Automatically sync new candidates")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "RMS Integration"
        verbose_name_plural = "RMS Integrations"

    def __str__(self):
        return f"{self.name} ({'connected' if self.is_connected else 'disconnected'})"

    @classmethod
    def get_active(cls):
        return cls.objects.first()


class SyncLog(models.Model):
    STATUS = (
        ("success", "Success"),
        ("failed", "Failed"),
        ("pending", "Pending"),
    )
    candidate = models.ForeignKey("candidates.Candidate", on_delete=models.CASCADE, related_name="sync_logs")
    status = models.CharField(max_length=10, choices=STATUS, default="pending")
    action = models.CharField(max_length=20, default="create", help_text="create | update | interview | status")
    request_payload = models.TextField(blank=True)
    response_payload = models.TextField(blank=True)
    error = models.TextField(blank=True)
    rms_id = models.CharField(max_length=100, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "Sync Log"
        verbose_name_plural = "Sync Logs"

    def __str__(self):
        return f"{self.candidate} - {self.action} - {self.status}"
