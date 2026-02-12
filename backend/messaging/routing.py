from django.urls import re_path
from . import consumers

websocket_urlpatterns = [
    re_path(r'ws/messaging/(?P<conversation_id>[^/]+)/$', consumers.ConversationConsumer.as_asgi()),
    re_path(r'ws/conversations/admin/$', consumers.AdminConversationsConsumer.as_asgi()),
]
