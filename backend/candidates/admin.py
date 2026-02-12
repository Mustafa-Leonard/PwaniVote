from django.contrib import admin
from .models import Candidate

@admin.register(Candidate)
class CandidateAdmin(admin.ModelAdmin):
    list_display = ('name', 'party_name', 'election')
    list_filter = ('election', 'party_name')
    search_fields = ('name', 'party_name')
