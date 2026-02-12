"""
Celery tasks for notifications app.
Handles sending emails, SMS, and push notifications asynchronously.
"""

from celery import shared_task
from django.core.mail import send_mail
from django.conf import settings
from .models import Notification
import logging

logger = logging.getLogger('pwanivote')


@shared_task(bind=True, max_retries=3, default_retry_delay=60)
def send_email_notification(self, notification_id):
    """
    Send email notification asynchronously.
    Retries up to 3 times with 60-second delay on failure.
    """
    try:
        notification = Notification.objects.get(id=notification_id)
        
        send_mail(
            subject=notification.title,
            message=notification.message,
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[notification.user.email],
            fail_silently=False,
        )
        
        notification.is_sent = True
        notification.save()
        
        logger.info(f"Email notification {notification_id} sent successfully")
        return f"Email sent to {notification.user.email}"
        
    except Notification.DoesNotExist:
        logger.error(f"Notification {notification_id} not found")
        return f"Notification {notification_id} not found"
    except Exception as exc:
        logger.error(f"Error sending email notification {notification_id}: {exc}")
        raise self.retry(exc=exc)


@shared_task
def send_pending_notifications():
    """
    Periodic task to send all pending notifications.
    Runs every minute via Celery Beat.
    """
    pending = Notification.objects.filter(is_sent=False, is_read=False)
    count = 0
    
    for notification in pending:
        send_email_notification.delay(notification.id)
        count += 1
    
    logger.info(f"Queued {count} pending notifications for sending")
    return f"Queued {count} notifications"


@shared_task
def send_bulk_notifications(user_ids, title, message):
    """
    Send notifications to multiple users.
    Used for election announcements, results, etc.
    """
    from accounts.models import Account
    
    notifications_created = 0
    for user_id in user_ids:
        try:
            user = Account.objects.get(id=user_id)
            notification = Notification.objects.create(
                user=user,
                title=title,
                message=message,
                notification_type='SYSTEM'
            )
            send_email_notification.delay(notification.id)
            notifications_created += 1
        except Account.DoesNotExist:
            logger.warning(f"User {user_id} not found for bulk notification")
            continue
    
    logger.info(f"Created and queued {notifications_created} bulk notifications")
    return f"Sent to {notifications_created} users"
