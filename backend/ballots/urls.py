from django.urls import path
from .views import CastBallotView, ReceiptView

urlpatterns = [
    path('cast/', CastBallotView.as_view(), name='cast-ballot'),
    path('receipt/<int:election_id>/', ReceiptView.as_view(), name='receipt-detail'),
]
