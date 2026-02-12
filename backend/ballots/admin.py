from django.contrib import admin
from .models import Vote

@admin.register(Vote)
class VoteAdmin(admin.ModelAdmin):
    list_display = ('ballot_id', 'voter', 'election', 'position', 'candidate', 'polling_station', 'created_at')
    list_filter = ('election', 'position', 'polling_station')
    search_fields = ('ballot_id', 'voter__username', 'candidate__name')
    readonly_fields = ('ballot_id', 'created_at', 'digital_signature')
