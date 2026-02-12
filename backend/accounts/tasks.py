"""
Celery tasks for accounts app.
Handles OTP cleanup and user-related background tasks.
"""

from celery import shared_task
from django_otp.plugins.otp_totp.models import TOTPDevice
from django.utils import timezone
from datetime import timedelta
import logging

logger = logging.getLogger('pwanivote')


@shared_task
def cleanup_expired_otp():
    """
    Clean up expired OTP devices and tokens.
    Runs daily at 2 AM via Celery Beat.
    """
    # Remove unconfirmed devices older than 24 hours
    cutoff = timezone.now() - timedelta(hours=24)
    expired_devices = TOTPDevice.objects.filter(
        confirmed=False,
        created_at__lt=cutoff
    )
    
    count = expired_devices.count()
    expired_devices.delete()
    
    logger.info(f"Cleaned up {count} expired OTP devices")
    return f"Deleted {count} expired OTP devices"


@shared_task
def send_otp_email(user_id, otp_code):
    """
    Send OTP code via email asynchronously.
    """
    from accounts.models import Account
    from django.core.mail import send_mail
    from django.conf import settings
    
    try:
        user = Voter.objects.get(id=user_id)
        
        send_mail(
            subject='PwaniVote - Your OTP Code',
            message=f'Your OTP code is: {otp_code}\n\nThis code will expire in 5 minutes.',
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[user.email],
            fail_silently=False,
        )
        
        logger.info(f"OTP email sent to user {user_id}")
        return f"OTP sent to {user.email}"
        
    except Voter.DoesNotExist:
        logger.error(f"User {user_id} not found")
        return f"User {user_id} not found"
    except Exception as exc:
        logger.error(f"Error sending OTP email: {exc}")
        raise


@shared_task
def verify_voter_iebc_status(voter_id):
    """
    Background task to verify voter with IEBC database.
    This would integrate with external IEBC API in production.
    """
    from accounts.models import Voter
    
    try:
        account = Account.objects.get(id=voter_id)

        # Placeholder for IEBC API integration
        # In production, this would call external verification service
        # For now, we'll simulate verification

        # Simulate API call delay
        import time
        time.sleep(2)

        # Mark profile as verified (in production, based on API response)
        if hasattr(account, 'voter_profile'):
            account.voter_profile.is_verified = True
            from django.utils import timezone
            account.voter_profile.verified_at = timezone.now()
            account.voter_profile.save()

        logger.info(f"Account {voter_id} verified with IEBC")
        return f"Account {voter_id} verified"
        
    except Voter.DoesNotExist:
        logger.error(f"Voter {voter_id} not found")
        return f"Voter {voter_id} not found"
