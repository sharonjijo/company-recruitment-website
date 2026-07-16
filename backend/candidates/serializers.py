from django.db.models import Q
from rest_framework import serializers
from rest_framework.exceptions import NotFound

from candidates.models import Candidate, CandidateStatus, SyncStatus, Gender
from jobs.models import Job, JobStatus


class JobIdentifierField(serializers.Field):
    """Resolve a job from external_job_id, slug, or title (case-insensitive).

    Required field. Surfaces errors per the Company Website <-> RMS contract:
      400 + "This vacancy is currently unavailable."  -> job exists but not published
      404 + "The selected job no longer exists."        -> no job matches the identifier
    """

    def run_validation(self, data):
        if data is None or data is serializers.empty:
            raise serializers.ValidationError("Please select a job before applying.")
        return super().run_validation(data)

    def to_internal_value(self, data):
        if not data or (isinstance(data, str) and not data.strip()):
            raise serializers.ValidationError("Please select a job before applying.")
        raw = data.strip() if isinstance(data, str) else data
        job = (
            Job.objects.filter(
                Q(external_job_id=raw) | Q(slug=raw) | Q(title__iexact=raw)
            )
            .order_by("id")
            .first()
        )
        if job is None:
            raise NotFound("The selected job no longer exists.")
        if job.status != JobStatus.PUBLISHED:
            raise serializers.ValidationError("This vacancy is currently unavailable.")
        return job

    def to_representation(self, value):
        return value.external_job_id or value.slug


class CandidateCreateSerializer(serializers.ModelSerializer):
    applying_job = JobIdentifierField(required=True)

    class Meta:
        model = Candidate
        fields = (
            "first_name", "last_name", "email", "phone", "gender", "date_of_birth",
            "address", "city", "state", "country", "qualification", "experience",
            "skills", "linkedin", "github", "portfolio", "cover_letter",
            "applying_job", "source_website",
        )

    def validate_email(self, value):
        return value.strip().lower()


class CandidateSerializer(serializers.ModelSerializer):
    applying_job_title = serializers.CharField(source="applying_job.title", read_only=True)
    department_name = serializers.CharField(
        source="applying_job.department.name", read_only=True, default=None
    )
    status_display = serializers.CharField(source="get_status_display", read_only=True)
    sync_status_display = serializers.CharField(source="get_sync_status_display", read_only=True)
    gender_display = serializers.CharField(source="get_gender_display", read_only=True)
    assigned_recruiters = serializers.SerializerMethodField()
    experience_display = serializers.SerializerMethodField()

    class Meta:
        model = Candidate
        fields = (
            "id", "uuid", "unique_id", "first_name", "last_name", "full_name",
            "email", "phone", "gender", "gender_display", "date_of_birth",
            "address", "city", "state", "country", "qualification", "experience",
            "experience_display", "skills", "linkedin", "github", "portfolio",
            "cover_letter", "applying_job", "applying_job_title", "department_name",
            "status", "status_display", "sync_status", "sync_status_display",
            "rms_id", "internal_notes", "source", "source_website", "assigned_recruiters",
            "applied_at", "created_at", "updated_at",
        )
        read_only_fields = fields

    def get_assigned_recruiters(self, obj):
        return [
            {"id": u.id, "name": u.get_full_name() or u.username, "role": u.role}
            for u in obj.assigned_recruiters.all()
        ]

    def get_experience_display(self, obj):
        return f"{obj.experience} yr" if obj.experience == 1 else f"{obj.experience} yrs"
