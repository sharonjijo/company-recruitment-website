from rest_framework import viewsets, permissions
from rest_framework.decorators import action
from rest_framework.response import Response

from accounts.permissions import IsHRStaff
from departments.models import Department
from departments.serializers import DepartmentSerializer


class DepartmentViewSet(viewsets.ModelViewSet):
    queryset = Department.objects.all()
    serializer_class = DepartmentSerializer

    def get_permissions(self):
        if self.action in ("list", "retrieve"):
            return [permissions.AllowAny()]
        return [IsHRStaff()]

    def get_queryset(self):
        queryset = Department.objects.all()
        if self.action in ("list", "retrieve"):
            queryset = queryset.filter(is_active=True)
        return queryset

    def list(self, request, *args, **kwargs):
        queryset = self.filter_queryset(self.get_queryset())
        from jobs.models import Job

        data = self.get_serializer(queryset, many=True).data
        # annotate with active published job count
        published = Job.objects.filter(status="published", is_active=True)
        counts = {}
        for j in published:
            counts[j.department_id] = counts.get(j.department_id, 0) + 1
        for d in data:
            d["job_count"] = counts.get(d["id"], 0)
        return Response(data)
