from django.db import models
from django.conf import settings

class Notification(models.Model):
    TYPES = [
        ('SYSTEM', 'System Alert'),
        ('ELECTION', 'Election Update'),
        ('SECURITY', 'Security Alert'),
    ]
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='notifications')
    title = models.CharField(max_length=255)
    message = models.TextField()
    type = models.CharField(max_length=20, choices=TYPES, default='SYSTEM')
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.type}: {self.title} for {self.user.username}"
