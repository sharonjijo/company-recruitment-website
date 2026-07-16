import logging

from django.db.models import Q
from rest_framework import viewsets, permissions, status
from rest_framework.decorators import api_view, permission_classes, action
from rest_framework.response import Response
from django.views.decorators.csrf import csrf_exempt

from accounts.permissions import IsHRStaff, IsHRAdmin, IsInterviewer
from candidates.models import Candidate, CandidateStatus, SyncStatus
from candidates.serializers import CandidateCreateSerializer, CandidateSerializer
from integrations.models import RMSConfig
from integrations.tasks import sync_candidate_to_rms
from jobs.models import Job
from notifications.utils import notify

logger = logging.getLogger(__name__)


def _trigger_sync(candidate):
    from integrations.tasks import dispatch_sync

    config = RMSConfig.get_active()
    if config and config.is_connected and config.auto_sync:
        dispatch_sync(candidate.id, action="create")


@api_view(["POST"])
@permission_classes([permissions.AllowAny])
@csrf_exempt
def apply_candidate(request):
    serializer = CandidateCreateSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    candidate = serializer.save(source="website")

    # Real-time + notification to HR
    notify(
        notification_type="new_application",
        title="New Application",
        message=f"{candidate.full_name} applied for {candidate.applying_job.title if candidate.applying_job else 'a role'}.",
        link=f"/candidates/{candidate.id}",
        candidate=candidate,
    )
    _broadcast_new_candidate(candidate)
    _trigger_sync(candidate)
    return Response(
        {"detail": "Application submitted successfully.", "id": candidate.id, "unique_id": candidate.unique_id},
        status=status.HTTP_201_CREATED,
    )


@api_view(["GET"])
@permission_classes([permissions.AllowAny])
def candidate_contacts_public(request):
    """Public, read-only list of candidate contact details for external software.

    Supports optional filters: ?source=website&status=new&search=...
    """
    from candidates.serializers import CandidateSerializer

    qs = Candidate.objects.select_related("applying_job").all()
    source = request.query_params.get("source")
    status_filter = request.query_params.get("status")
    search = request.query_params.get("search")
    if source:
        qs = qs.filter(source=source)
    if status_filter:
        qs = qs.filter(status=status_filter)
    if search:
        from django.db.models import Q

        qs = qs.filter(
            Q(first_name__icontains=search) | Q(last_name__icontains=search)
            | Q(email__icontains=search) | Q(phone__icontains=search)
        )
    qs = qs.order_by("-applied_at")[:100]
    data = CandidateSerializer(qs, many=True).data
    return Response({
        "count": len(data),
        "results": data,
    })


def _broadcast_new_candidate(candidate):
    try:
        from channels.layers import get_channel_layer
        from asgiref.sync import async_to_sync

        layer = get_channel_layer()
        if layer:
            async_to_sync(layer.group_send)(
                "hr_updates",
                {
                    "type": "candidate.new",
                    "data": {
                        "id": candidate.id,
                        "unique_id": candidate.unique_id,
                        "full_name": candidate.full_name,
                        "email": candidate.email,
                        "job": candidate.applying_job.title if candidate.applying_job else None,
                        "applied_at": candidate.applied_at.isoformat(),
                    },
                },
            )
    except Exception:
        pass


class CandidateViewSet(viewsets.ModelViewSet):
    serializer_class = CandidateSerializer
    lookup_field = "id"

    def get_permissions(self):
        if self.action == "retrieve":
            return [IsHRStaff()]
        if self.action in ("assign", "bulk_status", "bulk_delete", "bulk_assign", "retry_sync"):
            return [IsHRStaff()]
        if self.action in ("update", "partial_update"):
            return [IsHRStaff()]
        return [IsHRStaff()]

    def get_queryset(self):
        qs = Candidate.objects.select_related("applying_job", "applying_job__department").prefetch_related("assigned_recruiters")
        return qs

    def list(self, request, *args, **kwargs):
        queryset = self.get_queryset()

        search = request.query_params.get("search")
        status_filter = request.query_params.get("status")
        sync_status = request.query_params.get("sync_status")
        department = request.query_params.get("department")
        job = request.query_params.get("job")
        source = request.query_params.get("source")
        source_website = request.query_params.get("source_website")
        assigned_to_me = request.query_params.get("assigned_to_me") == "1"

        if search:
            queryset = queryset.filter(
                Q(first_name__icontains=search) | Q(last_name__icontains=search)
                | Q(email__icontains=search) | Q(phone__icontains=search)
                | Q(skills__icontains=search) | Q(city__icontains=search)
            )
        if status_filter:
            queryset = queryset.filter(status=status_filter)
        if sync_status:
            queryset = queryset.filter(sync_status=sync_status)
        if department:
            queryset = queryset.filter(applying_job__department__slug=department)
        if job:
            queryset = queryset.filter(applying_job__slug=job)
        if source:
            queryset = queryset.filter(source=source)
        if source_website:
            queryset = queryset.filter(source_website=source_website)
        if assigned_to_me and request.user.is_authenticated:
            queryset = queryset.filter(assigned_recruiters=request.user)

        sort = request.query_params.get("sort", "-applied_at")
        allowed = ["-applied_at", "applied_at", "first_name", "-first_name", "status", "-status", "city"]
        if sort in allowed:
            queryset = queryset.order_by(sort)

        page = self.paginate_queryset(queryset)
        if page is not None:
            return self.get_paginated_response(CandidateSerializer(page, many=True).data)
        return Response(CandidateSerializer(queryset, many=True).data)

    def partial_update(self, request, *args, **kwargs):
        candidate = self.get_object()
        old_status = candidate.status
        new_status = request.data.get("status")
        notes = request.data.get("internal_notes")

        if new_status is not None and new_status != old_status:
            candidate.status = new_status
            candidate.save(update_fields=["status"])
            notify(
                notification_type="status_changed",
                title="Candidate Status Updated",
                message=f"{candidate.full_name} moved to '{candidate.get_status_display()}'.",
                link=f"/candidates/{candidate.id}",
                candidate=candidate,
            )
            if new_status in (CandidateStatus.SHORTLISTED,):
                notify(
                    notification_type="candidate_shortlisted",
                    title="Candidate Shortlisted",
                    message=f"{candidate.full_name} was shortlisted.",
                    link=f"/candidates/{candidate.id}",
                    candidate=candidate,
                )
            if new_status == CandidateStatus.OFFER_ACCEPTED:
                notify(
                    notification_type="offer_accepted",
                    title="Offer Accepted",
                    message=f"{candidate.full_name} accepted the offer!",
                    link=f"/candidates/{candidate.id}",
                    candidate=candidate,
                )
            _trigger_sync(candidate)

        if "internal_notes" in request.data:
            candidate.internal_notes = request.data.get("internal_notes", candidate.internal_notes)
            candidate.save(update_fields=["internal_notes"])

        return Response(CandidateSerializer(candidate).data)

    @action(detail=True, methods=["post"])
    def retry_sync(self, request, id=None):
        candidate = self.get_object()
        config = RMSConfig.get_active()
        if not config or not config.is_connected:
            return Response({"detail": "RMS not connected."}, status=status.HTTP_400_BAD_REQUEST)
        candidate.sync_status = SyncStatus.PENDING
        candidate.save(update_fields=["sync_status"])
        sync_candidate_to_rms.delay(candidate.id, action="update")
        return Response({"sync_status": candidate.sync_status})

    @action(detail=False, methods=["post"])
    def bulk_status(self, request):
        ids = request.data.get("ids", [])
        new_status = request.data.get("status")
        if not ids or not new_status:
            return Response({"detail": "ids and status required."}, status=status.HTTP_400_BAD_REQUEST)
        updated = Candidate.objects.filter(id__in=ids).update(status=new_status)
        for c in Candidate.objects.filter(id__in=ids):
            _trigger_sync(c)
        return Response({"updated": updated})

    @action(detail=False, methods=["post"])
    def bulk_delete(self, request):
        ids = request.data.get("ids", [])
        if not ids:
            return Response({"detail": "ids required."}, status=status.HTTP_400_BAD_REQUEST)
        deleted, _ = Candidate.objects.filter(id__in=ids).delete()
        return Response({"deleted": deleted})

    @action(detail=False, methods=["post"])
    def bulk_assign(self, request):
        ids = request.data.get("ids", [])
        recruiter_id = request.data.get("recruiter_id")
        if not ids or not recruiter_id:
            return Response({"detail": "ids and recruiter_id required."}, status=status.HTTP_400_BAD_REQUEST)
        from accounts.models import User

        recruiter = User.objects.filter(id=recruiter_id).first()
        if not recruiter:
            return Response({"detail": "Recruiter not found."}, status=status.HTTP_404_NOT_FOUND)
        for c in Candidate.objects.filter(id__in=ids):
            c.assigned_recruiters.add(recruiter)
        return Response({"assigned": len(ids)})

    @action(detail=True, methods=["post"])
    def assign(self, request, id=None):
        candidate = self.get_object()
        recruiter_id = request.data.get("recruiter_id")
        from accounts.models import User

        recruiter = User.objects.filter(id=recruiter_id).first()
        if not recruiter:
            return Response({"detail": "Recruiter not found."}, status=status.HTTP_404_NOT_FOUND)
        candidate.assigned_recruiters.add(recruiter)
        return Response({"assigned": True})
