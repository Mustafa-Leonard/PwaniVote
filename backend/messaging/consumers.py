import json
from channels.generic.websocket import AsyncJsonWebsocketConsumer


class ConversationConsumer(AsyncJsonWebsocketConsumer):
    async def connect(self):
        self.conversation_id = self.scope['url_route']['kwargs']['conversation_id']
        self.group_name = f'conversation_{self.conversation_id}'

        # Join group
        await self.channel_layer.group_add(self.group_name, self.channel_name)
        await self.accept()

    async def disconnect(self, close_code):
        await self.channel_layer.group_discard(self.group_name, self.channel_name)

    async def receive_json(self, content, **kwargs):
        # Echo or ignore incoming WS messages; API should create messages
        action = content.get('action')
        if action == 'ping':
            await self.send_json({'pong': True})

    async def message_created(self, event):
        # event will contain message data
        await self.send_json({'type': 'message.created', 'message': event.get('message')})


class AdminConversationsConsumer(AsyncJsonWebsocketConsumer):
    """Consumer for admins to receive real-time updates about new conversations"""
    async def connect(self):
        self.group_name = 'admin_conversations'
        await self.channel_layer.group_add(self.group_name, self.channel_name)
        await self.accept()

    async def disconnect(self, close_code):
        await self.channel_layer.group_discard(self.group_name, self.channel_name)

    async def conversation_created(self, event):
        # Forward new conversation to subscribed admins
        await self.send_json({
            'type': 'conversation.created',
            'conversation': event.get('conversation')
        })

    async def receive_json(self, content, **kwargs):
        # Ignore incoming messages from clients
        return

