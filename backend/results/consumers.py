from channels.generic.websocket import AsyncJsonWebsocketConsumer
from django.core.cache import cache

class ResultsConsumer(AsyncJsonWebsocketConsumer):
    async def connect(self):
        self.election_id = self.scope['url_route']['kwargs'].get('election_id')
        self.group_name = f'election_{self.election_id}'

        await self.channel_layer.group_add(self.group_name, self.channel_name)
        await self.accept()

        # Send current cached results if available
        cache_key = f'election_results_{self.election_id}'
        cached = cache.get(cache_key)
        if cached:
            await self.send_json({
                'type': 'results.initial',
                'results': cached
            })

    async def disconnect(self, close_code):
        await self.channel_layer.group_discard(self.group_name, self.channel_name)

    async def results_updated(self, event):
        # Forward the updated results payload to the WebSocket client
        await self.send_json({
            'type': 'results.updated',
            'results': event.get('results')
        })

    async def receive_json(self, content, **kwargs):
        # Clients don't send messages for now; ignore
        return
