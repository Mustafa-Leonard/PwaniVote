from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.exceptions import ValidationError
from .models import Conversation, Message, ConversationParticipant
from .serializers import ConversationSerializer, MessageSerializer, VoterMessageSerializer
from notifications.models import Notification
from django.contrib.auth import get_user_model
from django.db.models import Q
from asgiref.sync import async_to_sync
from channels.layers import get_channel_layer
import logging

User = get_user_model()
logger = logging.getLogger('pwanivote')



def resolve_admin_recipients(election_id=None, case_id=None, jurisdiction=None, department=None):
    """
    Resolve which admins should receive this message based on:
    - election_id: admins assigned to this election
    - jurisdiction: admins in this jurisdiction
    - department: admins in this department
    - case_id: admins assigned to this case
    Returns queryset of User objects (staff members) who should receive the message.
    """
    admins = User.objects.filter(is_staff=True)
    
    if election_id:
        # Filter admins assigned to this election (via any relationship)
        # For now, include all staff; can be refined based on election assignments
        pass
    
    if jurisdiction:
        # Filter admins whose profile/role includes this jurisdiction
        # This would require a more complex user profile model; for now include all staff
        pass
    
    if department:
        # Filter admins in this department
        # This would require a department field on user profile; for now include all staff
        pass
    
    if case_id:
        # Filter admins assigned to this specific case
        # This would require case assignment tracking; for now include all staff
        pass
    
    # If no filters provided, route to all staff
    if not any([election_id, case_id, jurisdiction, department]):
        admins = User.objects.filter(is_staff=True)
    
    return admins if admins.exists() else User.objects.filter(is_staff=True)


class ConversationListView(generics.ListAPIView):
    serializer_class = ConversationSerializer
    permission_classes = (permissions.IsAuthenticated,)

    def get_queryset(self):
        qs = Conversation.objects.all().order_by('-created_at')
        # filter by department, assigned, jurisdiction
        department = self.request.query_params.get('department')
        assigned = self.request.query_params.get('assigned')
        jurisdiction = self.request.query_params.get('jurisdiction')
        if department:
            qs = qs.filter(department__iexact=department)
        if jurisdiction:
            qs = qs.filter(jurisdiction__iexact=jurisdiction)
        if assigned in ['true', 'True', '1']:
            qs = qs.filter(conversationparticipant__is_assigned=True)
        
        # Enforce access control: admins see their conversations, voters see conversations they're in
        if self.request.user.is_staff:
            # Admins can see conversations in their jurisdiction/department or assigned to them
            qs = qs.filter(participants=self.request.user)
        else:
            # Voters can only see conversations they started
            qs = qs.filter(participants=self.request.user)
        
        return qs.distinct()


class ConversationDetailView(generics.RetrieveAPIView):
    serializer_class = ConversationSerializer
    permission_classes = (permissions.IsAuthenticated,)
    queryset = Conversation.objects.all()

    def get_object(self):
        obj = super().get_object()
        # Enforce permission: user must be a participant
        if not obj.participants.filter(id=self.request.user.id).exists():
            self.permission_denied(self.request)
        return obj


class VoterSendMessageView(generics.CreateAPIView):
    """Endpoint for voters to send messages (creates or joins conversation)"""
    serializer_class = VoterMessageSerializer
    permission_classes = (permissions.IsAuthenticated,)

    def perform_create(self, serializer):
        voter = self.request.user
        content = serializer.validated_data['content']
        election_id = serializer.validated_data.get('election_id')
        case_id = serializer.validated_data.get('case_id', '')
        jurisdiction = serializer.validated_data.get('jurisdiction', '')
        department = serializer.validated_data.get('department', '')
        title = serializer.validated_data.get('title', '')

        # Resolve target admins
        admins = resolve_admin_recipients(election_id, case_id, jurisdiction, department)

        if not admins.exists():
            raise ValidationError("No administrators available to receive this message.")



        # Create or get conversation (unique per voter + first admin recipient)
        admin = admins.first()
        conv_title = title or f"Support Request - Case {case_id}" if case_id else f"Support Request"

        conv, created = Conversation.objects.update_or_create(
            case_id=case_id or None,
            election_id=election_id or None,
            defaults={
                'title': conv_title,
                'jurisdiction': jurisdiction,
                'department': department,
            }
        )

        # Add participants (voter + admins)
        if created:
            ConversationParticipant.objects.create(conversation=conv, user=voter)
            for admin in admins:
                ConversationParticipant.objects.create(conversation=conv, user=admin, is_assigned=True)

        # Create message
        msg = Message.objects.create(
            conversation=conv,
            sender=voter,
            content=content
        )

        # Create notifications for admins
        for admin in admins:
            Notification.objects.create(
                user=admin,
                title=f"New message from {voter.username}",
                message=content[:200],
                type='MESSAGE'
            )

        # Send real-time websocket event to admins (and voters in the conversation)
        try:
            channel_layer = get_channel_layer()
            payload = {
                'type': 'message.created',
                'message': {
                    'id': msg.id,
                    'sender': str(msg.sender),
                    'content': msg.content,
                    'created_at': msg.created_at.isoformat(),
                }
            }
            # Notify in conversation group
            async_to_sync(channel_layer.group_send)(f'conversation_{conv.id}', payload)
            
            # Notify admins about new conversation if this was the first message
            if created:
                async_to_sync(channel_layer.group_send)('admin_conversations', {
                    'type': 'conversation.created',
                    'conversation': {
                        'id': conv.id,
                        'title': conv.title,
                        'department': conv.department,
                        'jurisdiction': conv.jurisdiction,
                        'case_id': conv.case_id,
                    }
                })
        except Exception as e:
            logger.exception(f"Failed to send websocket event: {e}")


class MessageListCreateView(generics.ListCreateAPIView):
    serializer_class = MessageSerializer
    permission_classes = (permissions.IsAuthenticated,)

    def get_queryset(self):
        conv_id = self.kwargs.get('conversation_id')
        return Message.objects.filter(conversation_id=conv_id).order_by('created_at')

    def perform_create(self, serializer):
        conv_id = self.kwargs.get('conversation_id')
        conv = Conversation.objects.get(id=conv_id)
        
        # Enforce permission: user must be a participant
        if not conv.participants.filter(id=self.request.user.id).exists():
            raise permissions.PermissionDenied("You are not a participant in this conversation.")
        
        msg = serializer.save(conversation=conv, sender=self.request.user)
        
        # Notify other participants
        participants = conv.participants.exclude(id=self.request.user.id)
        for p in participants:
            Notification.objects.create(
                user=p,
                title=f"New message in {conv.title or ('#'+str(conv.id))}",
                message=msg.content[:200],
                type='MESSAGE'
            )
        
        # Send real-time websocket event to conversation group
        try:
            channel_layer = get_channel_layer()
            payload = {
                'type': 'message.created',
                'message': {
                    'id': msg.id,
                    'sender': str(msg.sender),
                    'content': msg.content,
                    'created_at': msg.created_at.isoformat(),
                }
            }
            async_to_sync(channel_layer.group_send)(f'conversation_{conv.id}', payload)
        except Exception as e:
            logger.exception(f"Failed to send websocket event: {e}")


class MarkMessagesReadView(generics.GenericAPIView):
    permission_classes = (permissions.IsAuthenticated,)

    def post(self, request, conversation_id):
        conv = Conversation.objects.filter(id=conversation_id).first()
        if not conv:
            return Response({'detail': 'Not found'}, status=status.HTTP_404_NOT_FOUND)
        
        # Enforce permission: user must be a participant
        if not conv.participants.filter(id=request.user.id).exists():
            return Response({'detail': 'Forbidden'}, status=status.HTTP_403_FORBIDDEN)
        
        msgs = conv.messages.exclude(read_by=request.user)
        for m in msgs:
            m.read_by.add(request.user)
        return Response({'marked': msgs.count()})

