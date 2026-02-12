from rest_framework import serializers, generics, permissions, status
from rest_framework.response import Response
from django.db.models import Prefetch
from .models import Election

from candidates.models import Candidate

# Use a lightweight nested serializer here to avoid importing the full CandidateSerializer
class CandidateSmallSerializer(serializers.ModelSerializer):
    class Meta:
        model = Candidate
        fields = ('id', 'name', 'party_name', 'photo')


class ElectionSerializer(serializers.ModelSerializer):
    candidates = CandidateSmallSerializer(many=True, read_only=True)
    # expose positions for admin UI and frontend contextual display
    class PositionSmallSerializer(serializers.ModelSerializer):
        class Meta:
            model = Candidate._meta.get_field('position').related_model
            fields = ('id', 'title', 'level')

    positions = PositionSmallSerializer(many=True, read_only=True)
    has_voted = serializers.SerializerMethodField()

    class Meta:
        model = Election
        fields = ('id', 'title', 'description', 'start_time', 'end_time', 'is_active', 'created_at', 'positions', 'candidates', 'has_voted')

    def get_has_voted(self, obj):
        from ballots.models import Vote
        user = self.context['request'].user
        if user.is_authenticated:
            return Vote.objects.filter(voter=user, election=obj).exists()
        return False


class ElectionListView(generics.ListAPIView):
    # Order active elections (avoid unordered pagination warnings) and
    # prefetch candidates while reducing queries by selecting candidate position
    queryset = Election.objects.filter(is_active=True).order_by('-start_time').prefetch_related(
        Prefetch('candidates', queryset=Candidate.objects.select_related('position').filter(is_active=True))
    )
    serializer_class = ElectionSerializer
    permission_classes = (permissions.IsAuthenticated,)

    def list(self, request, *args, **kwargs):
        try:
            return super().list(request, *args, **kwargs)
        except Exception:
            import traceback
            tb = traceback.format_exc()
            # Print to server console for easy capture
            print("Exception in ElectionListView:\n", tb)
            return Response({"detail": "Internal server error in ElectionListView", "trace": tb}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class ElectionDetailView(generics.RetrieveAPIView):
    queryset = Election.objects.all()
    serializer_class = ElectionSerializer
    permission_classes = (permissions.IsAuthenticated,)
