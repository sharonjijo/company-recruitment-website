import json
from datetime import timedelta

from django.db.models import Count, Q
from django.utils import timezone
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from accounts.permissions import IsHRStaff
from candidates.models import Candidate, CandidateStatus
from dashboard.models import CompanySettings
from dashboard.serializers import CompanySettingsSerializer
from interviews.models import Interview, InterviewStatus
from jobs.models import Job, JobStatus
from notifications.models import Notification
from integrations.models import RMSConfig


def _application_counts():
    now = timezone.now()
    today = now.date()
    week_ago = now - timedelta(days=7)
    month_ago = now - timedelta(days=30)
    return {
        "today": Candidate.objects.filter(applied_at__date=today).count(),
        "weekly": Candidate.objects.filter(applied_at__gte=week_ago).count(),
        "monthly": Candidate.objects.filter(applied_at__gte=month_ago).count(),
        "total": Candidate.objects.count(),
    }


@api_view(["GET"])
@permission_classes([IsHRStaff])
def overview(request):
    counts = _application_counts()
    active_jobs = Job.objects.filter(status=JobStatus.PUBLISHED).count()
    shortlisted = Candidate.objects.filter(status__in=[CandidateStatus.SHORTLISTED]).count()
    interview_scheduled = Candidate.objects.filter(status=CandidateStatus.INTERVIEW_SCHEDULED).count()
    offers_sent = Candidate.objects.filter(
        status__in=[CandidateStatus.OFFER_SENT, CandidateStatus.OFFER_ACCEPTED]
    ).count()
    joined = Candidate.objects.filter(status=CandidateStatus.JOINED).count()

    recent = Candidate.objects.select_related("applying_job")[:8]
    from candidates.serializers import CandidateSerializer

    recent_data = CandidateSerializer(recent, many=True).data

    config = RMSConfig.get_active()
    rms = {
        "is_connected": bool(config and config.is_connected) if config else False,
        "total_synced": config.total_synced if config else 0,
        "failed_sync": config.failed_sync if config else 0,
        "last_sync": config.last_sync.isoformat() if config and config.last_sync else None,
    }

    return Response({
        "applications": counts,
        "active_jobs": active_jobs,
        "shortlisted_candidates": shortlisted,
        "interview_scheduled": interview_scheduled,
        "offers_sent": offers_sent,
        "joined": joined,
        "recent_applications": recent_data,
        "rms": rms,
        "notifications_unread": Notification.objects.filter(read=False).count(),
    })


@api_view(["GET"])
@permission_classes([IsHRStaff])
def analytics(request):
    # Status breakdown
    status_breakdown = []
    for value, label in CandidateStatus.choices:
        status_breakdown.append({
            "status": value,
            "label": label,
            "count": Candidate.objects.filter(status=value).count(),
        })

    # Applications over last 12 months
    now = timezone.now()
    monthly = []
    for i in range(11, -1, -1):
        month_start = (now - timedelta(days=30 * i)).replace(day=1, hour=0, minute=0, second=0, microsecond=0)
        nxt = (month_start.replace(day=28) + timedelta(days=4)).replace(day=1)
        count = Candidate.objects.filter(applied_at__gte=month_start, applied_at__lt=nxt).count()
        monthly.append({"month": month_start.strftime("%b %Y"), "count": count})

    # Department-wise
    dept_data = Job.objects.values("department__name").annotate(count=Count("applications")).order_by("-count")
    department_wise = [
        {"department": d["department__name"] or "Unassigned", "count": d["count"]} for d in dept_data
    ]

    # Job-wise top
    job_data = Job.objects.annotate(count=Count("applications")).order_by("-count")[:10]
    job_wise = [{"job": j.title, "count": j.count} for j in job_data]

    # Sync status
    sync_breakdown = []
    for value, label in Candidate.SyncStatus.choices:
        sync_breakdown.append({"status": value, "label": label, "count": Candidate.objects.filter(sync_status=value).count()})

    # Funnel
    shortlisted = Candidate.objects.filter(status=CandidateStatus.SHORTLISTED).count()
    funnel = [
        {"stage": "Applied", "count": Candidate.objects.count()},
        {"stage": "Viewed", "count": Candidate.objects.filter(status__in=[CandidateStatus.VIEWED, CandidateStatus.SHORTLISTED, CandidateStatus.INTERVIEW_SCHEDULED, CandidateStatus.INTERVIEW_COMPLETED, CandidateStatus.OFFER_SENT, CandidateStatus.OFFER_ACCEPTED, CandidateStatus.JOINED]).count()},
        {"stage": "Shortlisted", "count": shortlisted},
        {"stage": "Interviewed", "count": Candidate.objects.filter(status__in=[CandidateStatus.INTERVIEW_COMPLETED, CandidateStatus.OFFER_SENT, CandidateStatus.OFFER_ACCEPTED, CandidateStatus.JOINED]).count()},
        {"stage": "Offered", "count": Candidate.objects.filter(status__in=[CandidateStatus.OFFER_SENT, CandidateStatus.OFFER_ACCEPTED, CandidateStatus.JOINED]).count()},
        {"stage": "Joined", "count": Candidate.objects.filter(status=CandidateStatus.JOINED).count()},
    ]

    return Response({
        "status_breakdown": status_breakdown,
        "monthly_applications": monthly,
        "department_wise": department_wise,
        "job_wise": job_wise,
        "sync_breakdown": sync_breakdown,
        "funnel": funnel,
    })


@api_view(["GET", "PUT", "PATCH"])
def company_settings(request):
    obj = CompanySettings.get_settings()
    if request.method == "GET":
        return Response(CompanySettingsSerializer(obj).data)
    # Write requires HR staff
    if not request.user.is_authenticated or not request.user.is_recruiter:
        return Response({"detail": "Not authorized."}, status=status.HTTP_403_FORBIDDEN)
    serializer = CompanySettingsSerializer(obj, data=request.data, partial=True)
    serializer.is_valid(raise_exception=True)
    serializer.save()
    _broadcast_settings(serializer.data)
    return Response(serializer.data)


@api_view(["GET"])
@permission_classes([AllowAny])
def contact_public(request):
    """Public, machine-readable contact details for external software."""
    obj = CompanySettings.get_settings()
    data = {
        "company_name": obj.company_name,
        "contact_email": obj.contact_email,
        "contact_phone": obj.contact_phone,
        "address": obj.address,
        "social": {
            "facebook": obj.social_facebook,
            "twitter": obj.social_twitter,
            "linkedin": obj.social_linkedin,
            "instagram": obj.social_instagram,
        },
        "updated_at": obj.updated_at.isoformat() if obj.updated_at else None,
    }
    return Response(data)


def _broadcast_settings(data):
    try:
        from channels.layers import get_channel_layer
        from asgiref.sync import async_to_sync

        layer = get_channel_layer()
        if layer:
            async_to_sync(layer.group_send)("hr_updates", {"type": "settings.update", "data": data})
    except Exception:
        pass
