import uuid

from django.db import models
from django.conf import settings

from jobs.models import Job


class CandidateStatus(models.TextChoices):
    NEW = "new", "New"
    VIEWED = "viewed", "Viewed"
    SHORTLISTED = "shortlisted", "Shortlisted"
    INTERVIEW_SCHEDULED = "interview_scheduled", "Interview Scheduled"
    INTERVIEW_COMPLETED = "interview_completed", "Interview Completed"
    OFFER_SENT = "offer_sent", "Offer Sent"
    OFFER_ACCEPTED = "offer_accepted", "Offer Accepted"
    REJECTED = "rejected", "Rejected"
    JOINED = "joined", "Joined"


class SyncStatus(models.TextChoices):
    PENDING = "pending", "Pending"
    SYNCING = "syncing", "Synchronizing"
    SYNCED = "synced", "Synced"
    FAILED = "failed", "Failed"


class Gender(models.TextChoices):
    MALE = "male", "Male"
    FEMALE = "female", "Female"
    OTHER = "other", "Other"
    PREFER_NOT = "prefer_not", "Prefer Not To Say"


class Candidate(models.Model):
    uuid = models.UUIDField(default=uuid.uuid4, unique=True, editable=False, db_index=True)
    unique_id = models.CharField(max_length=64, unique=True, blank=True, help_text="Stable external identifier for RMS")

    first_name = models.CharField(max_length=100)
    last_name = models.CharField(max_length=100)
    email = models.EmailField()
    phone = models.CharField(max_length=30)
    gender = models.CharField(max_length=20, choices=Gender.choices, blank=True)
    date_of_birth = models.DateField(null=True, blank=True)
    address = models.TextField(blank=True)
    city = models.CharField(max_length=100, blank=True)
    state = models.CharField(max_length=100, blank=True)
    country = models.CharField(max_length=100, blank=True)

    qualification = models.CharField(max_length=200, blank=True)
    experience = models.PositiveIntegerField(default=0, help_text="Years of experience")
    skills = models.TextField(blank=True)
    linkedin = models.URLField(blank=True)
    github = models.URLField(blank=True)
    portfolio = models.URLField(blank=True)
    cover_letter = models.TextField(blank=True)

    applying_job = models.ForeignKey(Job, on_delete=models.SET_NULL, null=True, blank=True, related_name="applications")

    status = models.CharField(max_length=25, choices=CandidateStatus.choices, default=CandidateStatus.NEW)
    sync_status = models.CharField(max_length=15, choices=SyncStatus.choices, default=SyncStatus.PENDING)
    rms_id = models.CharField(max_length=100, blank=True, null=True, help_text="ID in the RMS after sync")
    internal_notes = models.TextField(blank=True)
    source = models.CharField(max_length=50, default="website")
    source_website = models.URLField(blank=True, help_text="Originating external website URL")

    assigned_recruiters = models.ManyToManyField(
        settings.AUTH_USER_MODEL, blank=True, related_name="assigned_candidates"
    )

    applied_at = models.DateTimeField(auto_now_add=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-applied_at"]
        verbose_name = "Candidate"
        verbose_name_plural = "Candidates"

    def save(self, *args, **kwargs):
        if not self.unique_id:
            self.unique_id = self.uuid.hex
        super().save(*args, **kwargs)

    @property
    def full_name(self):
        return f"{self.first_name} {self.last_name}".strip()

    def __str__(self):
        return f"{self.full_name} - {self.applying_job.title if self.applying_job else 'N/A'}"
