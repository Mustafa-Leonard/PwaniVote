"""
Celery configuration for PwaniVote.
Background tasks for notifications, result aggregation, and scheduled jobs.
"""

import os
from celery import Celery
from celery.schedules import crontab

# Set the default Django settings module
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')

app = Celery('pwanivote')

# Load configuration from Django settings with CELERY_ prefix
app.config_from_object('django.conf:settings', namespace='CELERY')

# Auto-discover tasks from all installed apps
app.autodiscover_tasks()

# Celery Beat Schedule for periodic tasks
app.conf.beat_schedule = {
    # Aggregate election results every 5 minutes
    'aggregate-results-every-5-minutes': {
        'task': 'results.tasks.aggregate_election_results',
        'schedule': crontab(minute='*/5'),
    },
    # Send pending notifications every minute
    'send-pending-notifications': {
        'task': 'notifications.tasks.send_pending_notifications',
        'schedule': crontab(minute='*'),
    },
    # Clean up expired OTP tokens daily
    'cleanup-expired-otp-daily': {
        'task': 'accounts.tasks.cleanup_expired_otp',
        'schedule': crontab(hour=2, minute=0),  # 2 AM daily
    },
    # Generate daily audit reports
    'generate-daily-audit-report': {
        'task': 'audit_logs.tasks.generate_daily_report',
        'schedule': crontab(hour=23, minute=55),  # 11:55 PM daily
    },
}

# Task routing
app.conf.task_routes = {
    'notifications.*': {'queue': 'notifications'},
    'results.*': {'queue': 'results'},
    'audit_logs.*': {'queue': 'audit'},
}

@app.task(bind=True, ignore_result=True)
def debug_task(self):
    """Debug task for testing Celery setup"""
    print(f'Request: {self.request!r}')
