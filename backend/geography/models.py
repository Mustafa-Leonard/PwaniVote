from django.db import models

class County(models.Model):
    name = models.CharField(max_length=100, unique=True)
    code = models.CharField(max_length=10, unique=True)
    
    def __str__(self):
        return self.name

    class Meta:
        verbose_name_plural = "Counties"

class Constituency(models.Model):
    county = models.ForeignKey(County, on_delete=models.CASCADE, related_name='constituencies')
    name = models.CharField(max_length=100)
    code = models.CharField(max_length=10, unique=True)
    
    def __str__(self):
        return f"{self.name} ({self.county.name})"

    class Meta:
        verbose_name_plural = "Constituencies"
        unique_together = ('county', 'name')

class Ward(models.Model):
    constituency = models.ForeignKey(Constituency, on_delete=models.CASCADE, related_name='wards')
    name = models.CharField(max_length=100)
    
    def __str__(self):
        return f"{self.name} ({self.constituency.name})"

    class Meta:
        unique_together = ('constituency', 'name')

class PollingStation(models.Model):
    ward = models.ForeignKey(Ward, on_delete=models.CASCADE, related_name='polling_stations')
    name = models.CharField(max_length=100)
    code = models.CharField(max_length=20, unique=True)
    
    def __str__(self):
        return f"{self.name} - {self.code}"
