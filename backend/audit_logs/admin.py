from django.contrib import admin
from .models import AuditLog

@admin.register(AuditLog)
class AuditLogAdmin(admin.ModelAdmin):
    list_display = ('action', 'user', 'resource', 'timestamp', 'ip_address')
    list_filter = ('action', 'resource', 'timestamp')
    readonly_fields = ('user', 'action', 'resource', 'resource_id', 'ip_address', 'user_agent', 'timestamp')
    search_fields = ('user__username', 'action', 'resource')
