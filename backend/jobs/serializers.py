from rest_framework import serializers
from jobs.models import Job, EmploymentType, ExperienceLevel, JobStatus
from departments.serializers import DepartmentSerializer


class JobListSerializer(serializers.ModelSerializer):
    department = DepartmentSerializer(read_only=True)
    employment_type_display = serializers.CharField(source="get_employment_type_display", read_only=True)
    experience_display = serializers.CharField(source="get_experience_display", read_only=True)
    salary_display = serializers.CharField(read_only=True)
    application_count = serializers.IntegerField(read_only=True, default=0)

    class Meta:
        model = Job
        fields = (
            "id", "title", "slug", "external_job_id", "department", "location", "remote",
            "employment_type", "employment_type_display", "experience",
            "experience_display", "salary_display", "short_description",
            "posted_date", "is_featured", "views", "application_count",
        )


class JobDetailSerializer(serializers.ModelSerializer):
    department = DepartmentSerializer(read_only=True)
    employment_type_display = serializers.CharField(source="get_employment_type_display", read_only=True)
    experience_display = serializers.CharField(source="get_experience_display", read_only=True)
    salary_display = serializers.CharField(read_only=True)
    responsibilities_list = serializers.SerializerMethodField()
    requirements_list = serializers.SerializerMethodField()
    benefits_list = serializers.SerializerMethodField()
    skills_list = serializers.SerializerMethodField()
    application_count = serializers.IntegerField(read_only=True, default=0)

    class Meta:
        model = Job
        fields = (
            "id", "title", "slug", "external_job_id", "department", "location", "remote",
            "employment_type", "employment_type_display", "experience",
            "experience_display", "salary_min", "salary_max", "salary_display",
            "short_description", "description", "responsibilities",
            "responsibilities_list", "requirements", "requirements_list",
            "benefits", "benefits_list", "skills_required", "skills_list",
            "working_hours", "status", "is_featured", "views",
            "posted_date", "deadline", "created_at", "updated_at",
            "application_count",
        )

    def get_responsibilities_list(self, obj):
        return [line.strip() for line in obj.responsibilities.splitlines() if line.strip()]

    def get_requirements_list(self, obj):
        return [line.strip() for line in obj.requirements.splitlines() if line.strip()]

    def get_benefits_list(self, obj):
        return [line.strip() for line in obj.benefits.splitlines() if line.strip()]

    def get_skills_list(self, obj):
        return [s.strip() for s in obj.skills_required.split(",") if s.strip()]


class JobWriteSerializer(serializers.ModelSerializer):
    class Meta:
        model = Job
        fields = (
            "id", "title", "external_job_id", "department", "location", "remote", "employment_type",
            "experience", "salary_min", "salary_max", "short_description",
            "description", "responsibilities", "requirements", "benefits",
            "skills_required", "working_hours", "status", "is_featured",
            "deadline",
        )
        read_only_fields = ("id",)
        read_only_fields = ("id",)

    def validate(self, attrs):
        if attrs.get("salary_min") and attrs.get("salary_max"):
            if attrs["salary_max"] < attrs["salary_min"]:
                raise serializers.ValidationError({"salary_max": "Max salary must be >= min salary."})
        return attrs
