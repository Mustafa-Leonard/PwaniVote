from django.db import models
from django.conf import settings


class Conversation(models.Model):
    title = models.CharField(max_length=255, blank=True)
    department = models.CharField(max_length=128, blank=True, null=True)
    jurisdiction = models.CharField(max_length=128, blank=True, null=True)
    case_id = models.CharField(max_length=128, blank=True, null=True)
    election_id = models.IntegerField(blank=True, null=True)
    participants = models.ManyToManyField(settings.AUTH_USER_MODEL, through='ConversationParticipant', related_name='conversations')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        indexes = [
            models.Index(fields=['case_id']),
            models.Index(fields=['election_id']),
            models.Index(fields=['department']),
        ]

    def __str__(self):
        return self.title or f"Conversation {self.id}"


class ConversationParticipant(models.Model):
    conversation = models.ForeignKey(Conversation, on_delete=models.CASCADE)
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    is_assigned = models.BooleanField(default=False)
    joined_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = (('conversation', 'user'),)


class Message(models.Model):
    conversation = models.ForeignKey(Conversation, on_delete=models.CASCADE, related_name='messages')
    sender = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True)
    content = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)
    read_by = models.ManyToManyField(settings.AUTH_USER_MODEL, related_name='read_messages', blank=True)

    class Meta:
        ordering = ['created_at']
        indexes = [
            models.Index(fields=['conversation', 'created_at']),
        ]

    def __str__(self):
        return f"Msg {self.id} in conv {self.conversation_id} by {self.sender_id}"
