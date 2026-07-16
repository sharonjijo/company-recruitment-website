from rest_framework import serializers
from integrations.models import RMSConfig, SyncLog


class RMSConfigSerializer(serializers.ModelSerializer):
    client_secret = serializers.CharField(write_only=True, required=False, allow_blank=True)
    sync_token = serializers.CharField(write_only=True, required=False, allow_blank=True)

    class Meta:
        model = RMSConfig
        fields = (
            "id", "name", "rms_url", "company_id", "client_id",
            "client_secret", "sync_token", "is_connected", "last_sync",
            "last_sync_status", "total_synced", "failed_sync", "auto_sync",
            "created_at", "updated_at",
        )
        read_only_fields = (
            "id", "is_connected", "last_sync", "last_sync_status",
            "total_synced", "failed_sync", "created_at", "updated_at",
        )


class SyncLogSerializer(serializers.ModelSerializer):
    candidate_name = serializers.CharField(source="candidate.full_name", read_only=True)

    class Meta:
        model = SyncLog
        fields = ("id", "candidate", "candidate_name", "status", "action", "error", "rms_id", "created_at")
        read_only_fields = fields
