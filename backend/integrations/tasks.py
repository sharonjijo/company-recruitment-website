import logging

from celery import shared_task
from django.utils import timezone

from candidates.models import Candidate
from integrations.models import RMSConfig
from integrations.services import RMSClient, RMSClientError
from notifications.utils import notify

logger = logging.getLogger(__name__)


def _broadcast_candidate(candidate):
    try:
        from channels.layers import get_channel_layer
        from asgiref.sync import async_to_sync

        layer = get_channel_layer()
        if layer:
            async_to_sync(layer.group_send)(
                "hr_updates",
                {"type": "candidate.update", "data": _candidate_payload(candidate)},
            )
    except Exception:
        pass


def _candidate_payload(candidate):
    return {
        "id": candidate.id,
        "unique_id": candidate.unique_id,
        "full_name": candidate.full_name,
        "email": candidate.email,
        "status": candidate.status,
        "sync_status": candidate.sync_status,
        "rms_id": candidate.rms_id,
        "job": candidate.applying_job.title if candidate.applying_job else None,
        "applied_at": candidate.applied_at.isoformat(),
    }


@shared_task(bind=True, max_retries=2)
def sync_candidate_to_rms(self, candidate_id, action="create"):
    try:
        candidate = Candidate.objects.get(id=candidate_id)
    except Candidate.DoesNotExist:
        logger.warning(f"Candidate {candidate_id} not found for sync.")
        return None

    config = RMSConfig.get_active()
    if not config or not config.is_connected:
        candidate.sync_status = Candidate.SyncStatus.PENDING
        candidate.save(update_fields=["sync_status"])
        return None

    candidate.sync_status = Candidate.SyncStatus.SYNCING
    candidate.save(update_fields=["sync_status"])
    _broadcast_candidate(candidate)

    try:
        client = RMSClient(config)
        rms_id = client.sync_candidate(candidate, action=action)
        candidate.rms_id = rms_id
        candidate.sync_status = Candidate.SyncStatus.SYNCED
        candidate.save(update_fields=["rms_id", "sync_status"])
        config.total_synced = (config.total_synced or 0) + 1
        config.last_sync = timezone.now()
        config.last_sync_status = "success"
        config.save(update_fields=["total_synced", "last_sync", "last_sync_status"])
        _broadcast_candidate(candidate)
        notify(
            notification_type="sync_success",
            title="Synchronization Successful",
            message=f"{candidate.full_name} was synced to the RMS.",
            link=f"/candidates/{candidate.id}",
            candidate=candidate,
        )
        return rms_id
    except RMSClientError as e:
        candidate.sync_status = Candidate.SyncStatus.FAILED
        candidate.save(update_fields=["sync_status"])
        config.failed_sync = (config.failed_sync or 0) + 1
        config.last_sync = timezone.now()
        config.last_sync_status = "failed"
        config.save(update_fields=["failed_sync", "last_sync", "last_sync_status"])
        _broadcast_candidate(candidate)
        notify(
            notification_type="sync_failed",
            title="Synchronization Failed",
            message=f"Failed to sync {candidate.full_name}: {str(e)[:150]}",
            link=f"/candidates/{candidate.id}",
            candidate=candidate,
        )
        logger.error(f"Sync failed for {candidate_id}: {e}")
        return None


@shared_task
def retry_failed_syncs():
    config = RMSConfig.get_active()
    if not config or not config.is_connected:
        return 0
    failed = Candidate.objects.filter(sync_status=Candidate.SyncStatus.FAILED)
    count = 0
    for c in failed:
        dispatch_sync(c.id, action="update")
        count += 1
    return count


def dispatch_sync(candidate_id, action="create"):
    """Enqueue a sync task, falling back to eager execution if no broker is reachable."""
    try:
        sync_candidate_to_rms.delay(candidate_id, action=action)
    except Exception:
        logger.warning("Celery broker unavailable; running sync eagerly.")
        sync_candidate_to_rms(candidate_id, action=action)
