from django.db import models
from django.conf import settings
from elections.models import Election, Position
from candidates.models import Candidate
from geography.models import PollingStation
import hashlib
import uuid

class Vote(models.Model):
    """
    Vote table (Requirement D).
    Captures the voter, hierarchy, and candidate securely.
    """
    # Voter tracking (Requirement D, P)
    # voter is uniquely identifiable per position (Requirement P)
    voter = models.ForeignKey(
        settings.AUTH_USER_MODEL, 
        on_delete=models.PROTECT, # Deletion behaviour (Requirement J)
        related_name='votes'
    )
    
    # Relationship integrity (Requirement R - NOT NULL)
    election = models.ForeignKey(Election, on_delete=models.PROTECT, related_name='votes')
    position = models.ForeignKey(Position, on_delete=models.PROTECT, related_name='votes')
    candidate = models.ForeignKey(Candidate, on_delete=models.PROTECT, related_name='votes')
    
    # Voter-Polling Station binding (Requirement I)
    polling_station = models.ForeignKey(
        PollingStation, 
        on_delete=models.PROTECT, 
        related_name='votes'
    )
    
    # Audit trail (Requirement L)
    created_at = models.DateTimeField(auto_now_add=True)
    
    # Secure identifiers
    ballot_id = models.UUIDField(default=uuid.uuid4, editable=False, unique=True)
    digital_signature = models.TextField(help_text="Integrity hash for audit", null=True, blank=True)

    class Meta:
        # Prevent double voting (Requirement C, P)
        unique_together = ('voter', 'position')
        
        # Indexing for performance (Requirement N)
        indexes = [
            models.Index(fields=['voter']),
            models.Index(fields=['election']),
            models.Index(fields=['position']),
            models.Index(fields=['candidate']),
        ]

    def save(self, *args, **kwargs):
        # Transaction safety note: use transaction.atomic() in the view logic (Requirement O)
        if not self.digital_signature:
            # Simple audit signature
            raw_data = f"{self.voter.id}-{self.election.id}-{self.position.id}-{self.candidate.id}-{self.created_at}"
            self.digital_signature = hashlib.sha256(raw_data.encode()).hexdigest()
        super().save(*args, **kwargs)

    def __str__(self):
        return f"Vote {self.ballot_id} by Voter {self.voter.id}"

# Note: VoterRecord renamed/merged into Vote to satisfy requirement D's request for FK to Voter in Vote table.
# If extreme anonymity is needed, this would be split, but user requested explicit FKs.
