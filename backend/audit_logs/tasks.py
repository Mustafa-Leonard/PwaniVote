"""
Celery tasks for audit logs and compliance reporting.
"""

from celery import shared_task
from django.utils import timezone
from datetime import timedelta
from .models import AuditLog
import logging
import csv
from io import StringIO

logger = logging.getLogger('pwanivote')


@shared_task
def generate_daily_report():
    """
    Generate daily audit report.
    Runs at 11:55 PM every day via Celery Beat.
    """
    today = timezone.now().date()
    yesterday = today - timedelta(days=1)
    
    # Get all audit logs from yesterday
    logs = AuditLog.objects.filter(
        timestamp__date=yesterday
    ).select_related('user')
    
    # Aggregate statistics
    total_actions = logs.count()
    unique_users = logs.values('user').distinct().count()
    actions_by_type = {}
    
    for log in logs:
        action = log.action
        actions_by_type[action] = actions_by_type.get(action, 0) + 1
    
    report = {
        'date': str(yesterday),
        'total_actions': total_actions,
        'unique_users': unique_users,
        'actions_breakdown': actions_by_type,
        'generated_at': str(timezone.now())
    }
    
    logger.info(f"Daily audit report generated: {total_actions} actions by {unique_users} users")
    return report


@shared_task
def cleanup_old_audit_logs(days=90):
    """
    Archive or delete audit logs older than specified days.
    Default: 90 days retention.
    """
    cutoff_date = timezone.now() - timedelta(days=days)
    old_logs = AuditLog.objects.filter(timestamp__lt=cutoff_date)
    count = old_logs.count()
    
    # In production, you might want to archive to S3 or another storage
    # For now, we'll just delete
    old_logs.delete()
    
    logger.info(f"Cleaned up {count} audit logs older than {days} days")
    return f"Deleted {count} old audit logs"


@shared_task
def export_audit_logs(start_date, end_date, user_id=None):
    """
    Export audit logs to CSV for compliance reporting.
    """
    logs = AuditLog.objects.filter(
        timestamp__range=[start_date, end_date]
    ).select_related('user')
    
    if user_id:
        logs = logs.filter(user_id=user_id)
    
    # Generate CSV
    output = StringIO()
    writer = csv.writer(output)
    writer.writerow(['Timestamp', 'User', 'Action', 'Resource', 'Resource ID', 'IP Address', 'Details'])
    
    for log in logs:
        writer.writerow([
            log.timestamp,
            log.user.email if log.user else 'Anonymous',
            log.action,
            log.resource,
            log.resource_id,
            log.ip_address,
            log.details
        ])
    
    csv_content = output.getvalue()
    output.close()
    
    logger.info(f"Exported {logs.count()} audit logs")
    return csv_content


@shared_task
def detect_suspicious_activity():
    """
    Analyze recent audit logs for suspicious patterns.
    Runs periodically to detect:
    - Multiple failed login attempts
    - Unusual voting patterns
    - Rapid successive actions
    """
    # Look at last hour
    one_hour_ago = timezone.now() - timedelta(hours=1)
    recent_logs = AuditLog.objects.filter(timestamp__gte=one_hour_ago)
    
    suspicious_users = []
    
    # Check for multiple failed logins
    failed_logins = recent_logs.filter(action='LOGIN_FAILED')
    for user_id in failed_logins.values_list('user_id', flat=True).distinct():
        count = failed_logins.filter(user_id=user_id).count()
        if count >= 5:
            suspicious_users.append({
                'user_id': user_id,
                'reason': f'{count} failed login attempts',
                'severity': 'HIGH'
            })
    
    # Check for rapid voting (potential bot)
    votes = recent_logs.filter(action='CAST_VOTE')
    for user_id in votes.values_list('user_id', flat=True).distinct():
        user_votes = votes.filter(user_id=user_id).order_by('timestamp')
        if user_votes.count() > 1:
            # Check time between votes
            times = list(user_votes.values_list('timestamp', flat=True))
            for i in range(1, len(times)):
                time_diff = (times[i] - times[i-1]).total_seconds()
                if time_diff < 10:  # Less than 10 seconds between votes
                    suspicious_users.append({
                        'user_id': user_id,
                        'reason': 'Rapid successive voting',
                        'severity': 'MEDIUM'
                    })
                    break
    
    if suspicious_users:
        logger.warning(f"Detected {len(suspicious_users)} suspicious activities")
    
    return suspicious_users
