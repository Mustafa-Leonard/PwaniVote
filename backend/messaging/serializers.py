from rest_framework import serializers
from .models import Conversation, Message, ConversationParticipant
from django.contrib.auth import get_user_model

User = get_user_model()


class MessageSerializer(serializers.ModelSerializer):
    sender = serializers.StringRelatedField(read_only=True)

    class Meta:
        model = Message
        fields = ('id', 'conversation', 'sender', 'content', 'created_at')


class VoterMessageSerializer(serializers.Serializer):
    """Serializer for voters to send messages (creates or joins conversation)"""
    content = serializers.CharField(max_length=5000)
    election_id = serializers.IntegerField(required=False, allow_null=True)
    case_id = serializers.CharField(max_length=128, required=False, allow_blank=True)
    jurisdiction = serializers.CharField(max_length=128, required=False, allow_blank=True)
    department = serializers.CharField(max_length=128, required=False, allow_blank=True)
    title = serializers.CharField(max_length=255, required=False, allow_blank=True)

    def validate_content(self, value):
        if not value.strip():
            raise serializers.ValidationError("Message content cannot be empty.")
        return value.strip()


class ConversationSerializer(serializers.ModelSerializer):
    last_message = serializers.SerializerMethodField()
    unread_count = serializers.SerializerMethodField()

    class Meta:
        model = Conversation
        fields = ('id', 'title', 'department', 'jurisdiction', 'case_id', 'created_at', 'last_message', 'unread_count')

    def get_last_message(self, obj):
        msg = obj.messages.order_by('-created_at').first()
        if not msg:
            return None
        return MessageSerializer(msg).data

    def get_unread_count(self, obj):
        request = self.context.get('request')
        if not request or not request.user.is_authenticated:
            return 0
        return obj.messages.exclude(read_by=request.user).count()
