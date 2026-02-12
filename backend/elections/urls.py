from django.urls import path
from .views import ElectionListView, ElectionDetailView

urlpatterns = [
    path('', ElectionListView.as_view(), name='election-list'),
    path('<int:pk>/', ElectionDetailView.as_view(), name='election-detail'),
]
