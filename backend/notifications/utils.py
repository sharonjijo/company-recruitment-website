from notifications.models import Notification, NotificationType


def notify(
    notification_type=NotificationType.GENERAL,
    title="",
    message="",
    link="",
    user=None,
    candidate=None,
):
    """Create a notification (and broadcast over WebSocket)."""
    n = Notification.objects.create(
        user=user,
        type=notification_type,
        title=title,
        message=message,
        link=link,
        related_candidate=candidate,
    )
    _broadcast_notification(n)
    return n


def _broadcast_notification(notification):
    try:
        from channels.layers import get_channel_layer
        from asgiref.sync import async_to_sync

        layer = get_channel_layer()
        if layer:
            async_to_sync(layer.group_send)(
                "hr_updates",
                {
                    "type": "notification.message",
                    "data": {
                        "id": notification.id,
                        "type": notification.type,
                        "title": notification.title,
                        "message": notification.message,
                        "link": notification.link,
                        "created_at": notification.created_at.isoformat(),
                    },
                },
            )
    except Exception:
        pass
