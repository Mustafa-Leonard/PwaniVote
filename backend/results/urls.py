from django.urls import path
from .views import ResultsView

urlpatterns = [
    path('<int:election_id>/', ResultsView.as_view(), name='election-results'),
]
