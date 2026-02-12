from django.urls import path
from .views import ConversationListView, ConversationDetailView, MessageListCreateView, MarkMessagesReadView, VoterSendMessageView

urlpatterns = [
    path('', ConversationListView.as_view(), name='conversation-list'),
    path('send/', VoterSendMessageView.as_view(), name='voter-send-message'),
    path('<int:pk>/', ConversationDetailView.as_view(), name='conversation-detail'),
    path('<int:conversation_id>/messages/', MessageListCreateView.as_view(), name='message-list-create'),
    path('<int:conversation_id>/mark-read/', MarkMessagesReadView.as_view(), name='mark-read'),
]
