from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response

from accounts.permissions import IsHRStaff
from notifications.models import Notification
from notifications.serializers import NotificationSerializer


class NotificationViewSet(viewsets.ModelViewSet):
    serializer_class = NotificationSerializer

    def get_permissions(self):
        return [IsHRStaff()]

    def get_queryset(self):
        user = self.request.user
        return Notification.objects.filter(user=user) | Notification.objects.filter(user__isnull=True)

    def list(self, request, *args, **kwargs):
        queryset = self.get_queryset()
        unread = request.query_params.get("unread_only") == "1"
        if unread:
            queryset = queryset.filter(read=False)
        limit = request.query_params.get("limit")
        if limit:
            queryset = queryset[: int(limit)]
        return Response(NotificationSerializer(queryset, many=True).data)

    @action(detail=False, methods=["get"])
    def unread_count(self, request):
        count = self.get_queryset().filter(read=False).count()
        return Response({"count": count})

    @action(detail=True, methods=["post"])
    def mark_read(self, request, pk=None):
        n = self.get_object()
        n.read = True
        n.save(update_fields=["read"])
        return Response({"status": "ok"})

    @action(detail=False, methods=["post"])
    def mark_all_read(self, request):
        self.get_queryset().filter(read=False).update(read=True)
        return Response({"status": "ok"})
