from rest_framework import serializers
from .models import Account, VoterProfile, StaffProfile, Role

class VoterProfileSerializer(serializers.ModelSerializer):
    county_name = serializers.ReadOnlyField(source='county.name')
    constituency_name = serializers.ReadOnlyField(source='constituency.name')
    ward_name = serializers.ReadOnlyField(source='ward.name')
    polling_station_name = serializers.ReadOnlyField(source='polling_station.name')

    class Meta:
        model = VoterProfile
        fields = '__all__'
        read_only_fields = ('user', 'is_verified', 'verified_at', 'verified_by')

class StaffProfileSerializer(serializers.ModelSerializer):
    role_name = serializers.ReadOnlyField(source='role.name')
    class Meta:
        model = StaffProfile
        fields = '__all__'
        read_only_fields = ('user',)

class AccountSerializer(serializers.ModelSerializer):
    voter_profile = VoterProfileSerializer(read_only=True)
    staff_profile = StaffProfileSerializer(read_only=True)
    
    county = serializers.SerializerMethodField()

    def get_county(self, obj):
        if hasattr(obj, 'voter_profile') and obj.voter_profile and obj.voter_profile.county:
            return obj.voter_profile.county.name
        return None
    is_verified_iebc = serializers.SerializerMethodField()
    
    def get_is_verified_iebc(self, obj):
        return getattr(obj, 'voter_profile', None).is_verified_iebc if hasattr(obj, 'voter_profile') and obj.voter_profile else False
    
    class Meta:
        model = Account
        fields = (
            'id', 'username', 'first_name', 'last_name', 'email', 
            'national_id', 'phone_number', 'is_active', 'is_staff', 
            'voter_profile', 'staff_profile', 'county', 'is_verified_iebc'
        )

# For backward compatibility / Login view
class VoterSerializer(AccountSerializer):
    class Meta(AccountSerializer.Meta):
        pass

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)

    class Meta:
        model = Account
        fields = ('username', 'password', 'first_name', 'last_name', 'email', 'national_id', 'phone_number')

    def create(self, validated_data):
        user = Account.objects.create_user(
            username=validated_data['username'],
            password=validated_data['password'],
            first_name=validated_data['first_name'],
            last_name=validated_data['last_name'],
            email=validated_data.get('email', ''),
            national_id=validated_data['national_id'],
            phone_number=validated_data['phone_number']
        )
        return user

class SupportTicketSerializer(serializers.ModelSerializer):
    class Meta:
        from .models import SupportTicket
        model = SupportTicket
        fields = ('id', 'email', 'subject', 'message', 'created_at', 'resolved')
        read_only_fields = ('created_at', 'resolved', 'id')
