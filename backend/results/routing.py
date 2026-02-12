from django.urls import re_path
from . import consumers

websocket_urlpatterns = [
    re_path(r'ws/results/(?P<election_id>[^/]+)/$', consumers.ResultsConsumer.as_asgi()),
]
