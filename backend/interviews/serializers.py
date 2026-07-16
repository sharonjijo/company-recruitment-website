from rest_framework import serializers
from interviews.models import Interview, InterviewType, InterviewStatus
from candidates.serializers import CandidateSerializer
from accounts.serializers import UserSerializer


class InterviewSerializer(serializers.ModelSerializer):
    candidate_detail = CandidateSerializer(source="candidate", read_only=True)
    interviewer_detail = UserSerializer(source="interviewer", read_only=True)
    interview_type_display = serializers.CharField(source="get_interview_type_display", read_only=True)
    status_display = serializers.CharField(source="get_status_display", read_only=True)

    class Meta:
        model = Interview
        fields = (
            "id", "candidate", "candidate_detail", "interviewer", "interviewer_detail",
            "interview_type", "interview_type_display", "scheduled_at",
            "duration_minutes", "location", "meeting_link", "status", "status_display",
            "notes", "feedback", "rating", "created_at", "updated_at",
        )
        read_only_fields = ("id", "created_at", "updated_at", "candidate_detail", "interviewer_detail")

    def validate_scheduled_at(self, value):
        from django.utils import timezone

        if value < timezone.now():
            raise serializers.ValidationError("Scheduled time must be in the future.")
        return value
