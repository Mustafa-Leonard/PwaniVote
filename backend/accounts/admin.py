from django.contrib import admin
from .models import Account, Role, VoterProfile, StaffProfile

@admin.register(Account)
class AccountAdmin(admin.ModelAdmin):
    list_display = ('username', 'national_id', 'phone_number', 'is_active', 'deleted_at')
    list_filter = ('is_active',)
    search_fields = ('username', 'national_id', 'phone_number')

@admin.register(Role)
class RoleAdmin(admin.ModelAdmin):
    list_display = ('name', 'description')

@admin.register(VoterProfile)
class VoterProfileAdmin(admin.ModelAdmin):
    list_display = ('voter_number', 'user', 'county', 'constituency', 'ward', 'polling_station', 'is_verified')
    list_filter = ('is_verified', 'county')
    search_fields = ('voter_number', 'user__username', 'user__national_id')

@admin.register(StaffProfile)
class StaffProfileAdmin(admin.ModelAdmin):
    list_display = ('employee_id', 'user', 'role')
    list_filter = ('role',)
    search_fields = ('employee_id', 'user__username')
