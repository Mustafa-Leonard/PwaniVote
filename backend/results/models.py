from django.db import models
from elections.models import Election
from candidates.models import Candidate

class ElectionResult(models.Model):
    election = models.ForeignKey(Election, on_delete=models.CASCADE)
    candidate = models.ForeignKey(Candidate, on_delete=models.CASCADE)
    vote_count = models.PositiveIntegerField(default=0)
    percentage = models.DecimalField(max_digits=5, decimal_places=2, default=0.00)
    last_calculated = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ('election', 'candidate')

    def __str__(self):
        return f"Results for {self.candidate.name} in {self.election.title}"
