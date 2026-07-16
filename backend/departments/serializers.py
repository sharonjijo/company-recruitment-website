from rest_framework import serializers
from departments.models import Department


class DepartmentSerializer(serializers.ModelSerializer):
    job_count = serializers.IntegerField(read_only=True, default=0)

    class Meta:
        model = Department
        fields = ("id", "name", "slug", "description", "icon", "head", "is_active", "job_count", "created_at", "updated_at")
        read_only_fields = ("id", "slug", "created_at", "updated_at")


class DepartmentDetailSerializer(DepartmentSerializer):
    pass
