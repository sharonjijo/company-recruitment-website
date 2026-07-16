from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response

from accounts.permissions import IsHRStaff, IsInterviewer
from candidates.models import Candidate, CandidateStatus
from interviews.models import Interview, InterviewStatus
from interviews.serializers import InterviewSerializer
from notifications.utils import notify


class InterviewViewSet(viewsets.ModelViewSet):
    serializer_class = InterviewSerializer

    def get_permissions(self):
        if self.action in ("feedback",):
            return [IsInterviewer()]
        return [IsHRStaff()]

    def get_queryset(self):
        qs = Interview.objects.select_related("candidate", "interviewer").all()
        candidate_id = self.request.query_params.get("candidate")
        if candidate_id:
            qs = qs.filter(candidate_id=candidate_id)
        status_filter = self.request.query_params.get("status")
        if status_filter:
            qs = qs.filter(status=status_filter)
        return qs

    def perform_create(self, serializer):
        interview = serializer.save(created_by=self.request.user)
        candidate = interview.candidate
        if candidate.status in (CandidateStatus.NEW, CandidateStatus.VIEWED, CandidateStatus.SHORTLISTED):
            candidate.status = CandidateStatus.INTERVIEW_SCHEDULED
            candidate.save(update_fields=["status"])
        notify(
            notification_type="interview_scheduled",
            title="Interview Scheduled",
            message=f"Interview with {candidate.full_name} scheduled for {interview.scheduled_at:%Y-%m-%d %H:%M}.",
            link=f"/interviews/{interview.id}",
            candidate=candidate,
        )
        _broadcast(interview)

    def perform_update(self, serializer):
        interview = serializer.save()
        if interview.status == InterviewStatus.COMPLETED:
            candidate = interview.candidate
            if candidate.status != CandidateStatus.OFFER_SENT:
                candidate.status = CandidateStatus.INTERVIEW_COMPLETED
                candidate.save(update_fields=["status"])
        _broadcast(interview)

    @action(detail=True, methods=["post"])
    def feedback(self, request, pk=None):
        interview = self.get_object()
        interview.feedback = request.data.get("feedback", interview.feedback)
        interview.rating = request.data.get("rating", interview.rating)
        interview.status = InterviewStatus.COMPLETED
        interview.save(update_fields=["feedback", "rating", "status"])
        candidate = interview.candidate
        if candidate.status != CandidateStatus.OFFER_SENT:
            candidate.status = CandidateStatus.INTERVIEW_COMPLETED
            candidate.save(update_fields=["status"])
        return Response(InterviewSerializer(interview).data)


def _broadcast(interview):
    try:
        from channels.layers import get_channel_layer
        from asgiref.sync import async_to_sync

        layer = get_channel_layer()
        if layer:
            async_to_sync(layer.group_send)(
                "hr_updates",
                {"type": "interview.update", "data": InterviewSerializer(interview).data},
            )
    except Exception:
        pass
