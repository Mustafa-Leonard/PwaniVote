from rest_framework import serializers, generics, permissions, status
from rest_framework.response import Response
from rest_framework_simplejwt.authentication import JWTAuthentication
from rest_framework.parsers import MultiPartParser, FormParser
from django.shortcuts import get_object_or_404
from .models import Candidate


class CandidateSerializer(serializers.ModelSerializer):
    election_title = serializers.SerializerMethodField(read_only=True)
    position_title = serializers.SerializerMethodField(read_only=True)
    photo_url = serializers.SerializerMethodField(read_only=True)

    class Meta:
        model = Candidate
        fields = [
            'id', 'election', 'position', 'name', 'party_name', 'biography', 'photo', 'is_active', 'deleted_at',
            'election_title', 'position_title', 'photo_url'
        ]
        # include the method fields
        extra_kwargs = {
            'election': {'required': True},
            'position': {'required': True}
        }

    def get_election_title(self, obj):
        return getattr(obj.election, 'title', '')

    def get_position_title(self, obj):
        return getattr(obj.position, 'title', '')

    def get_photo_url(self, obj):
        request = self.context.get('request')
        if obj.photo:
            try:
                url = obj.photo.url
            except Exception:
                return None
            if request:
                return request.build_absolute_uri(url)
            return url
        return None


class IsAdminOrReadOnly(permissions.BasePermission):
    """Allow read access to anyone, but restrict write access to admin users."""

    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return True
        return bool(request.user and request.user.is_staff)


class CandidateListCreateView(generics.ListCreateAPIView):
    authentication_classes = (JWTAuthentication,)
    serializer_class = CandidateSerializer
    parser_classes = (MultiPartParser, FormParser)
    permission_classes = (IsAdminOrReadOnly,)

    def list(self, request, *args, **kwargs):
        try:
            return super().list(request, *args, **kwargs)
        except Exception:
            import traceback
            tb = traceback.format_exc()
            print("Exception in CandidateListCreateView:\n", tb)
            return Response({"detail": "Internal server error in CandidateListCreateView", "trace": tb}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    def get_queryset(self):
        election_id = self.request.query_params.get('election_id')
        queryset = Candidate.objects.filter(is_active=True).select_related('position', 'election').order_by('position__id', 'name')
        if election_id:
            return queryset.filter(election_id=election_id)
        return queryset


class CandidateDetailView(generics.RetrieveUpdateDestroyAPIView):
    authentication_classes = (JWTAuthentication,)
    serializer_class = CandidateSerializer
    parser_classes = (MultiPartParser, FormParser)
    permission_classes = (IsAdminOrReadOnly,)
    lookup_field = 'pk'

    def get_queryset(self):
        return Candidate.objects.select_related('position', 'election')

    def perform_destroy(self, instance):
        # Soft delete the candidate
        instance.delete()
