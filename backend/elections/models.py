from django.db import models

class Election(models.Model):
    title = models.CharField(max_length=200)
    description = models.TextField()
    
    # Time window protection (Requirement G)
    start_time = models.DateTimeField()
    end_time = models.DateTimeField()
    
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.title

    class Meta:
        verbose_name_plural = "Elections"

class Position(models.Model):
    """
    Position/Seat modelling (Requirement F). 
    Enforces that candidates belong to a specific seat in an election.
    """
    election = models.ForeignKey(Election, on_delete=models.CASCADE, related_name='positions')
    title = models.CharField(max_length=100) # e.g., "President", "Governor", "MP", "MCA"
    level = models.CharField(max_length=50) # "National", "County", etc.
    
    def __str__(self):
        return f"{self.title} - {self.election.title}"

    class Meta:
        unique_together = ('election', 'title')
        indexes = [
            models.Index(fields=['election']),
        ]
