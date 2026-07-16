import json

from channels.generic.websocket import AsyncWebsocketConsumer
from channels.db import database_sync_to_async
from django.contrib.auth.models import AnonymousUser


class HRUpdatesConsumer(AsyncWebsocketConsumer):
    """WebSocket delivering real-time HR updates."""

    async def connect(self):
        user = self.scope.get("user", AnonymousUser())
        self.group = "hr_updates"
        if not user or user.is_anonymous:
            await self.close(code=4401)
            return
        await self.channel_layer.group_add(self.group, self.channel_name)
        await self.accept()
        await self.send(text_data=json.dumps({"type": "connection", "status": "connected", "user": user.username}))

    async def disconnect(self, close_code):
        if hasattr(self, "group"):
            await self.channel_layer.group_discard(self.group, self.channel_name)

    async def receive(self, text_data=None, bytes_data=None):
        # not expecting inbound messages; could handle ping/pong
        pass

    async def notification_message(self, event):
        await self.send(text_data=json.dumps({"type": "notification", "data": event["data"]}))

    async def candidate_new(self, event):
        await self.send(text_data=json.dumps({"type": "candidate_new", "data": event["data"]}))

    async def candidate_update(self, event):
        await self.send(text_data=json.dumps({"type": "candidate_update", "data": event["data"]}))

    async def interview_update(self, event):
        await self.send(text_data=json.dumps({"type": "interview_update", "data": event["data"]}))

    async def job_update(self, event):
        await self.send(text_data=json.dumps({"type": "job_update", "data": event["data"]}))

    async def settings_update(self, event):
        await self.send(text_data=json.dumps({"type": "settings_update", "data": event["data"]}))
