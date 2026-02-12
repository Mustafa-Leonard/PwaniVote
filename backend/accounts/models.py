from django.contrib.auth.models import AbstractUser
from django.db import models
from django.utils import timezone
from phonenumber_field.modelfields import PhoneNumberField
from geography.models import PollingStation, County, Constituency, Ward

class Account(AbstractUser):
    """
    Base authentication model. Shared by Voters and Staff.
    """
    national_id = models.CharField(max_length=20, unique=True, verbose_name="National ID")
    phone_number = PhoneNumberField(unique=True)
    
    # Audit & Soft Delete
    is_active = models.BooleanField(default=True)
    deleted_at = models.DateTimeField(null=True, blank=True)
    
    class Meta:
        indexes = [
            models.Index(fields=['national_id']),
        ]
        verbose_name = "Account"
        verbose_name_plural = "Accounts"

    def delete(self, *args, **kwargs):
        self.is_active = False
        self.deleted_at = timezone.now()
        self.save()

    def __str__(self):
        return f"{self.get_full_name()} ({self.national_id})"

class Role(models.Model):
    """
    Staff roles: Admin, Election Officer, Verifier, etc.
    """
    name = models.CharField(max_length=50, unique=True)
    description = models.TextField(blank=True)
    
    def __str__(self):
        return self.name

class VoterProfile(models.Model):
    """
    Detailed voter information.
    """
    user = models.OneToOneField(Account, on_delete=models.CASCADE, related_name='voter_profile')
    voter_number = models.CharField(max_length=50, unique=True, null=True, blank=True)
    
    # Administrative Geography (Requirement H)
    county = models.ForeignKey(County, on_delete=models.PROTECT, null=True, blank=True)
    constituency = models.ForeignKey(Constituency, on_delete=models.PROTECT, null=True, blank=True)
    ward = models.ForeignKey(Ward, on_delete=models.PROTECT, null=True, blank=True)
    
    # Voter-Polling Station binding (Requirement I)
    polling_station = models.ForeignKey(PollingStation, on_delete=models.PROTECT, null=True, blank=True)
    
    # Verification Audit (Requirement L)
    is_verified = models.BooleanField(default=False)
    is_verified_iebc = models.BooleanField(default=False)
    verified_at = models.DateTimeField(null=True, blank=True)
    verified_by = models.ForeignKey(
        Account, 
        on_delete=models.SET_NULL, 
        null=True, 
        blank=True, 
        related_name='verified_voters_set'
    )
    
    # Biometric data status
    has_biometric = models.BooleanField(default=False)
    
    class Meta:
        indexes = [
            models.Index(fields=['voter_number']),
        ]

    def __str__(self):
        return f"Voter {self.voter_number}"

class StaffProfile(models.Model):
    """
    Detailed official/admin information.
    """
    user = models.OneToOneField(Account, on_delete=models.CASCADE, related_name='staff_profile')
    role = models.ForeignKey(Role, on_delete=models.PROTECT)
    employee_id = models.CharField(max_length=50, unique=True)
    
    def __str__(self):
        return f"{self.role.name}: {self.user.get_full_name()}"

class SupportTicket(models.Model):
    user = models.ForeignKey(Account, on_delete=models.CASCADE, null=True, blank=True)
    email = models.EmailField()
    subject = models.CharField(max_length=200)
    message = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)
    resolved = models.BooleanField(default=False)

    def __str__(self):
        return f"{self.subject} - {self.email}"
