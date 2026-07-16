from django.db.models import Q, Count
from django.utils import timezone
from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response

from accounts.permissions import IsHRStaff
from departments.models import Department
from jobs.models import Job, JobStatus
from jobs.serializers import JobListSerializer, JobDetailSerializer, JobWriteSerializer


def annotate_counts(queryset):
    return queryset.annotate(application_count=Count("applications", distinct=True))


class JobViewSet(viewsets.ModelViewSet):
    queryset = Job.objects.all()
    lookup_field = "slug"

    def get_serializer_class(self):
        if self.action in ("create", "update", "partial_update"):
            return JobWriteSerializer
        if self.action in ("retrieve",):
            return JobDetailSerializer
        return JobListSerializer

    def get_object(self):
        queryset = self.filter_queryset(self.get_queryset())
        lookup = self.kwargs.get(self.lookup_field)
        if lookup is not None:
            from django.db.models import Q
            from django.shortcuts import get_object_or_404

            obj = get_object_or_404(queryset, Q(slug=lookup) | Q(external_job_id=lookup))
            self.check_object_permissions(self.request, obj)
            return obj
        return super().get_object()

    def get_permissions(self):
        if self.action in ("list", "retrieve", "featured", "filters", "increment_views"):
            return [permissions.AllowAny()]
        return [IsHRStaff()]

    def get_queryset(self):
        queryset = annotate_counts(Job.objects.select_related("department").order_by("-created_at"))
        if self.action in ("list", "retrieve", "featured"):
            queryset = queryset.filter(status=JobStatus.PUBLISHED)
        return queryset

    def list(self, request, *args, **kwargs):
        queryset = self.filter_queryset(self.get_queryset())

        search = request.query_params.get("search")
        department = request.query_params.get("department")
        location = request.query_params.get("location")
        employment_type = request.query_params.get("employment_type")
        experience = request.query_params.get("experience")

        if search:
            queryset = queryset.filter(
                Q(title__icontains=search) | Q(short_description__icontains=search)
                | Q(skills_required__icontains=search) | Q(description__icontains=search)
            )
        if department:
            queryset = queryset.filter(department__slug=department)
        if location:
            queryset = queryset.filter(location__icontains=location)
        if employment_type:
            queryset = queryset.filter(employment_type=employment_type)
        if experience:
            queryset = queryset.filter(experience=experience)

        page = self.paginate_queryset(queryset)
        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)
        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=["get"])
    def featured(self, request):
        queryset = self.get_queryset().filter(is_featured=True)[:6]
        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=["get"])
    def filters(self, request):
        locations = list(Job.objects.filter(status=JobStatus.PUBLISHED).values_list("location", flat=True).distinct())
        departments = Department.objects.filter(is_active=True, jobs__status=JobStatus.PUBLISHED).distinct()
        from departments.serializers import DepartmentSerializer

        return Response({
            "locations": sorted(set(locations)),
            "departments": DepartmentSerializer(departments, many=True).data,
            "employment_types": [{"value": v, "label": l} for v, l in Job.EmploymentType.choices],
            "experience_levels": [{"value": v, "label": l} for v, l in Job.ExperienceLevel.choices],
        })

    @action(detail=True, methods=["post"])
    def increment_views(self, request, slug=None):
        job = self.get_object()
        job.views = (job.views or 0) + 1
        job.save(update_fields=["views"])
        return Response({"views": job.views})

    @action(detail=True, methods=["post"])
    def publish(self, request, slug=None):
        job = self.get_object()
        job.status = JobStatus.PUBLISHED
        if not job.posted_date:
            job.posted_date = timezone.now()
        job.save(update_fields=["status", "posted_date"])
        return Response({"status": job.status})

    @action(detail=True, methods=["post"])
    def close(self, request, slug=None):
        job = self.get_object()
        job.status = JobStatus.CLOSED
        job.save(update_fields=["status"])
        return Response({"status": job.status})

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)
