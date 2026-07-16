import csv
from datetime import timedelta
from django.db.models import Count
from django.http import HttpResponse
from django.utils import timezone
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from accounts.permissions import IsHRStaff
from candidates.models import Candidate, CandidateStatus
from integrations.models import RMSConfig
from jobs.models import Job


@api_view(["GET"])
@permission_classes([IsHRStaff])
def report_summary(request):
    now = timezone.now()
    today = now.date()
    period = request.query_params.get("period", "30d")
    if period == "7d":
        since = now - timedelta(days=7)
    elif period == "90d":
        since = now - timedelta(days=90)
    else:
        since = now - timedelta(days=30)

    daily = Candidate.objects.filter(applied_at__date=today).count()
    weekly = Candidate.objects.filter(applied_at__gte=now - timedelta(days=7)).count()
    monthly = Candidate.objects.filter(applied_at__gte=now - timedelta(days=30)).count()

    # Daily trend within period
    trend = []
    d = since.date()
    while d <= today:
        trend.append({"date": d.isoformat(), "count": Candidate.objects.filter(applied_at__date=d).count()})
        d += timedelta(days=1)

    # Job-wise
    job_wise = [
        {"job": j.title, "department": j.department.name if j.department else "", "count": j.applications.count()}
        for j in Job.objects.annotate(c=Count("applications")).order_by("-c")[:20]
    ]

    # Department-wise
    dept_wise = [
        {"department": d["department__name"] or "Unassigned", "count": d["c"]}
        for d in Job.objects.values("department__name").annotate(c=Count("applications")).order_by("-c")
    ]

    # Candidate source
    sources = {}
    for c in Candidate.objects.values_list("source", flat=True):
        sources[c] = sources.get(c, 0) + 1
    source_report = [{"source": k, "count": v} for k, v in sources.items()]

    # Hiring stats
    config = RMSConfig.get_active()
    hiring = {
        "total": Candidate.objects.count(),
        "shortlisted": Candidate.objects.filter(status=CandidateStatus.SHORTLISTED).count(),
        "interviewed": Candidate.objects.filter(status=CandidateStatus.INTERVIEW_COMPLETED).count(),
        "offers_sent": Candidate.objects.filter(status__in=[CandidateStatus.OFFER_SENT, CandidateStatus.OFFER_ACCEPTED]).count(),
        "joined": Candidate.objects.filter(status=CandidateStatus.JOINED).count(),
        "rejected": Candidate.objects.filter(status=CandidateStatus.REJECTED).count(),
        "synced": Candidate.objects.filter(sync_status=Candidate.SyncStatus.SYNCED).count(),
        "pending_sync": Candidate.objects.filter(sync_status=Candidate.SyncStatus.PENDING).count(),
        "failed_sync": Candidate.objects.filter(sync_status=Candidate.SyncStatus.FAILED).count(),
    }

    funnel = [
        {"stage": "Applied", "count": hiring["total"]},
        {"stage": "Shortlisted", "count": hiring["shortlisted"]},
        {"stage": "Interviewed", "count": hiring["interviewed"]},
        {"stage": "Offered", "count": hiring["offers_sent"]},
        {"stage": "Joined", "count": hiring["joined"]},
    ]

    return Response({
        "period": period,
        "daily": daily,
        "weekly": weekly,
        "monthly": monthly,
        "trend": trend,
        "job_wise": job_wise,
        "department_wise": dept_wise,
        "source_report": source_report,
        "hiring_stats": hiring,
        "funnel": funnel,
    })


@api_view(["GET"])
@permission_classes([IsHRStaff])
def export_candidates_csv(request):
    response = HttpResponse(content_type="text/csv")
    response["Content-Disposition"] = 'attachment; filename="candidates.csv"'
    writer = csv.writer(response)
    writer.writerow([
        "Unique ID", "First Name", "Last Name", "Email", "Phone", "Job",
        "Status", "Sync Status", "RMS ID", "Applied At",
    ])
    for c in Candidate.objects.select_related("applying_job").all():
        writer.writerow([
            c.unique_id, c.first_name, c.last_name, c.email, c.phone,
            c.applying_job.title if c.applying_job else "", c.get_status_display(),
            c.get_sync_status_display(), c.rms_id or "", c.applied_at.isoformat(),
        ])
    return response
