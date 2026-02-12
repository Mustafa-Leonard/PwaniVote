from django.urls import path
from .views import VoterProfileDetailView

urlpatterns = [
    path('profile/', VoterProfileDetailView.as_view(), name='voter-profile'),
]
