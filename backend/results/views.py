from rest_framework import views, permissions
from rest_framework.response import Response
from rest_framework_simplejwt.authentication import JWTAuthentication
from ballots.models import Vote
from candidates.models import Candidate
from elections.models import Election, Position
from django.db.models import Count
from django.utils import timezone

class ResultsView(views.APIView):
    # We'll handle access control inside the view: public only after election closes.
    authentication_classes = (JWTAuthentication,)
    permission_classes = (permissions.AllowAny,)

    def get(self, request, election_id):
        position_id = request.query_params.get('position_id')
        
        try:
            election = Election.objects.get(id=election_id)
            if position_id:
                position = Position.objects.get(id=position_id, election=election)
                candidates_qs = Candidate.objects.filter(position=position, is_active=True)
                title = f"{election.title} - {position.title}"
            else:
                # If no position specified, maybe return all positions or first one?
                # For now, let's just return a summary or error if ambiguous
                position = election.positions.first()
                if not position:
                    return Response({"error": "No positions found for this election"}, status=404)
                candidates_qs = Candidate.objects.filter(position=position, is_active=True)
                title = f"{election.title} - {position.title}"
        except (Election.DoesNotExist, Position.DoesNotExist):
            return Response({"error": "Election or Position not found"}, status=404)

        # Restrict live results visibility: only staff can view results while election is active
        now = timezone.now()
        election_active = (election.start_time <= now) and (now <= election.end_time)
        if election_active and not (request.user.is_authenticated and request.user.is_staff):
            return Response({"error": "Live results are restricted during voting. Results will be public after the election closes."}, status=403)

        # Count total votes for the specific position
        total_votes = Vote.objects.filter(position=position).count()
        
        # Use aggregation to get counts for all candidates efficiently
        candidates_with_counts = candidates_qs.annotate(
            votes=Count('votes') # Note: related_name loop
        ).order_by('-votes')
        
        results = [{
            "id": cand.id,
            "name": cand.name,
            "party": cand.party_name,
            "photo": cand.photo.url if cand.photo else None,
            "votes": cand.votes,
            "percentage": (cand.votes / total_votes * 100) if total_votes > 0 else 0,
        } for cand in candidates_with_counts]

        return Response({
            "election": election.title,
            "position": position.title if position else None,
            "election_id": election.id,
            "status": "active" if election_active else "completed",
            "start_time": election.start_time,
            "end_time": election.end_time,
            "total_votes": total_votes,
            "results": results,
        })
