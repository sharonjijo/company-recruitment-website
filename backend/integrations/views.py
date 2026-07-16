import logging

from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response

from accounts.permissions import IsHRAdmin
from integrations.models import RMSConfig, SyncLog
from integrations.serializers import RMSConfigSerializer, SyncLogSerializer
from integrations.services import RMSClient
from integrations.tasks import retry_failed_syncs, sync_candidate_to_rms

logger = logging.getLogger(__name__)


class RMSConfigViewSet(viewsets.ModelViewSet):
    queryset = RMSConfig.objects.all()
    serializer_class = RMSConfigSerializer
    permission_classes = [IsHRAdmin]

    @action(detail=True, methods=["post"])
    def test_connection(self, request, pk=None):
        config = self.get_object()
        client = RMSClient(config)
        result = client.test_connection()
        return Response(result)

    @action(detail=True, methods=["post"])
    def connect(self, request, pk=None):
        config = self.get_object()
        client = RMSClient(config)
        result = client.test_connection()
        config.is_connected = result.get("connected", False)
        config.last_sync_status = "success" if config.is_connected else "failed"
        config.save(update_fields=["is_connected", "last_sync_status"])
        return Response({"is_connected": config.is_connected, "result": result})

    @action(detail=True, methods=["post"])
    def disconnect(self, request, pk=None):
        config = self.get_object()
        config.is_connected = False
        config.save(update_fields=["is_connected"])
        return Response({"is_connected": False})

    @action(detail=False, methods=["post"])
    def retry_failed(self, request):
        try:
            retry_failed_syncs.delay()
        except Exception:
            retry_failed_syncs()
        return Response({"triggered": True})


class SyncLogViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = SyncLog.objects.all()
    serializer_class = SyncLogSerializer
    permission_classes = [IsHRAdmin]

    def get_queryset(self):
        queryset = SyncLog.objects.all()
        candidate_id = self.request.query_params.get("candidate")
        if candidate_id:
            queryset = queryset.filter(candidate_id=candidate_id)
        return queryset
