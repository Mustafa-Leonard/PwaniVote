from rest_framework import serializers, views, status, permissions
from rest_framework.response import Response
from django.db import transaction
from django.utils import timezone
from .models import Vote
from elections.models import Election, Position
from candidates.models import Candidate
from audit_logs.models import AuditLog

class VoteSerializer(serializers.ModelSerializer):
    class Meta:
        model = Vote
        fields = ('election', 'position', 'candidate', 'polling_station', 'ballot_id', 'digital_signature', 'created_at')
        read_only_fields = ('ballot_id', 'digital_signature', 'created_at')

class CastBallotView(views.APIView):
    permission_classes = (permissions.IsAuthenticated,)

    @transaction.atomic # Requirement O
    def post(self, request):
        election_id = request.data.get('election')
        position_id = request.data.get('position')
        candidate_id = request.data.get('candidate')
        
        try:
            election = Election.objects.get(id=election_id, is_active=True)
            position = Position.objects.get(id=position_id, election=election)
            candidate = Candidate.objects.get(id=candidate_id, position=position, is_active=True)
        except (Election.DoesNotExist, Position.DoesNotExist, Candidate.DoesNotExist):
            return Response({"error": "Invalid election, position or candidate"}, status=status.HTTP_400_BAD_REQUEST)

        # 1. Time window protection (Requirement G)
        now = timezone.now()
        if now < election.start_time:
            return Response({"error": "Voting for this election has not started yet"}, status=status.HTTP_403_FORBIDDEN)
        if now > election.end_time:
            return Response({"error": "Voting for this election has closed"}, status=status.HTTP_403_FORBIDDEN)

        # 2. Check polling station binding (Requirement I)
        if not hasattr(request.user, 'voter_profile'):
            return Response({"error": "You must have a voter profile to cast a vote"}, status=status.HTTP_403_FORBIDDEN)
        
        voter_profile = request.user.voter_profile
        if not voter_profile.is_verified:
            return Response({"error": "Your voter registration is not yet verified"}, status=status.HTTP_403_FORBIDDEN)

        # 3. Check if already voted for this position (Requirement C, P)
        if Vote.objects.filter(voter=request.user, position=position).exists():
            return Response({"error": f"You have already cast a vote for {position.title}"}, status=status.HTTP_403_FORBIDDEN)

        # 4. Create the vote
        vote = Vote.objects.create(
            voter=request.user,
            election=election,
            position=position,
            candidate=candidate,
            polling_station=voter_profile.polling_station
        )
        
        # Audit Log
        AuditLog.objects.create(
            user=request.user,
            action="CAST_VOTE",
            resource="Vote",
            resource_id=str(vote.ballot_id),
            ip_address=request.META.get('REMOTE_ADDR')
        )

        return Response(VoteSerializer(vote).data, status=status.HTTP_201_CREATED)

class ReceiptView(views.APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def get(self, request, election_id):
        # Users can have multiple receipts per election (one per position)
        # select related to avoid N+1 when accessing FK fields in the response
        votes = Vote.objects.filter(voter=request.user, election_id=election_id).select_related('position', 'candidate', 'polling_station')
        if not votes.exists():
            return Response({"error": "No votes found for this election"}, status=404)
        
        return Response([
            {
                "position": vote.position.title,
                "candidate": {
                    "name": vote.candidate.name,
                    "party": vote.candidate.party_name
                },
                "ballot_id": str(vote.ballot_id),
                "timestamp": vote.created_at,
                "digital_signature": vote.digital_signature,
                "polling_station": vote.polling_station.name
            } for vote in votes
        ])
