from django.db import models
from django.utils import timezone
from elections.models import Election, Position

class Candidate(models.Model):
    """
    Candidate model (Requirement E/F).
    Links to exactly one election and one position.
    """
    election = models.ForeignKey(
        Election, 
        on_delete=models.PROTECT, # Protect history (Requirement J)
        related_name='candidates'
    )
    position = models.ForeignKey(
        Position, 
        on_delete=models.PROTECT, 
        related_name='candidates'
    )
    name = models.CharField(max_length=100)
    party_name = models.CharField(max_length=100, blank=True)
    biography = models.TextField(blank=True)
    photo = models.ImageField(upload_to='candidates/', blank=True, null=True)
    
    # Soft deletes (Requirement K)
    is_active = models.BooleanField(default=True)
    deleted_at = models.DateTimeField(null=True, blank=True)

    def delete(self, *args, **kwargs):
        self.is_active = False
        self.deleted_at = timezone.now()
        self.save()

    def __str__(self):
        return f"{self.name} ({self.position.title})"

    class Meta:
        indexes = [
            models.Index(fields=['election']),
            models.Index(fields=['position']),
        ]
