from rest_framework import generics, permissions
from accounts.models import VoterProfile
from accounts.serializers import VoterProfileSerializer

class VoterProfileDetailView(generics.RetrieveUpdateAPIView):
    serializer_class = VoterProfileSerializer
    permission_classes = (permissions.IsAuthenticated,)

    def get_object(self):
        # Profile is created automatically or handled in registration
        profile, _ = VoterProfile.objects.get_or_create(user=self.request.user)
        return profile
