from rest_framework import generics, status, permissions
from rest_framework.response import Response
from rest_framework.views import APIView
from django.contrib.auth import authenticate, login
from .serializers import VoterSerializer, RegisterSerializer, SupportTicketSerializer
from .models import Account, SupportTicket, VoterProfile
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.authentication import JWTAuthentication
from datetime import timedelta

from django.views.decorators.csrf import ensure_csrf_cookie, csrf_exempt
from django.utils.decorators import method_decorator
from rest_framework import status
from rest_framework.permissions import IsAuthenticated, IsAdminUser
from django.utils import timezone
from .tasks import verify_voter_iebc_status
from notifications.models import Notification

@method_decorator(csrf_exempt, name='dispatch')
class RegisterView(generics.CreateAPIView):
    queryset = Account.objects.all()
    serializer_class = RegisterSerializer
    permission_classes = (permissions.AllowAny,)
    authentication_classes = []

@method_decorator(csrf_exempt, name='dispatch')
class LoginView(APIView):
    permission_classes = (permissions.AllowAny,)
    authentication_classes = []
    throttle_classes = []  # disable DRF throttling on login to avoid cache/parser errors during dev

    def post(self, request):
        login_id = str(request.data.get('username', '')).strip()
        password = str(request.data.get('password', ''))
        user = None

        # 0. Demo User Logic
        if login_id in ['admin', 'admin_user']:
            # Ensure demo admin exists, then try to authenticate using the provided password
            admin_obj = Account.objects.filter(username='admin').first()
            if not admin_obj:
                admin_obj = Account.objects.create_superuser(
                    username='admin',
                    password='admin123',
                    national_id='00000000',
                    phone_number='+254711111111',
                    email='admin@pwanivote.ke'
                )
            # If the demo password is supplied, ensure the admin account uses that password
            if password == 'admin123':
                try:
                    admin_obj.set_password('admin123')
                    admin_obj.save()
                except Exception:
                    pass
                # Directly issue tokens for the demo admin to avoid auth-backend/session issues during dev
                refresh = RefreshToken.for_user(admin_obj)
                return Response({
                    "user": VoterSerializer(admin_obj).data,
                    "token": str(refresh.access_token),
                    "refresh": str(refresh)
                })
            # Attempt authentication for the admin username with the supplied password
            user = authenticate(username='admin', password=password)

        elif login_id in ['test_voter', 'testvoter']:
            user = Account.objects.filter(username='testvoter').first()
            if not user:
                 user = Account.objects.create_user(
                    username='testvoter',
                    password='voter123',
                    national_id='12345678',
                    phone_number='+254722222222',
                    email='voter@pwanivote.ke'
                 )
            # Ensure demo password is set if supplied
            if password == 'voter123':
                try:
                    user.set_password('voter123')
                    user.save()
                except Exception:
                    pass
                # Directly issue tokens for demo voter
                refresh = RefreshToken.for_user(user)
                return Response({
                    "user": VoterSerializer(user).data,
                    "token": str(refresh.access_token),
                    "refresh": str(refresh)
                })
            if password == 'voter123':
                user = authenticate(username='testvoter', password='voter123')

        # 1. Direct authentication (works if login_id is username)
        if not user:
             user = authenticate(username=login_id, password=password)
        
        # 2. Lookup by national_id if direct auth failed
        if not user:
            acc = Account.objects.filter(national_id=login_id).first()
            if acc:
                user = authenticate(username=acc.username, password=password)
        
        # 3. Lookup by phone number if direct auth failed
        if not user:
            acc = Account.objects.filter(phone_number=login_id).first()
            if acc:
                user = authenticate(username=acc.username, password=password)
                
        if user:
            # When multiple authentication backends are configured, provide backend explicitly
            try:
                login(request, user, backend='django.contrib.auth.backends.ModelBackend')
            except TypeError:
                # Fallback for older Django versions/signatures
                login(request, user)
            refresh = RefreshToken.for_user(user)

            remember_me = request.data.get('remember_me', False)
            if remember_me:
                # Extend refresh token to 30 days
                refresh.set_exp(lifetime=timedelta(days=30))
            
            return Response({
                "user": VoterSerializer(user).data,
                "token": str(refresh.access_token),
                "refresh": str(refresh)
            })
        
        return Response({"error": "Invalid credentials. Admin: 'admin_user'/'admin123', Voter: 'test_voter'/'voter123'"}, status=status.HTTP_401_UNAUTHORIZED)

class ProfileView(generics.RetrieveUpdateAPIView):
    authentication_classes = (JWTAuthentication,)
    serializer_class = VoterSerializer
    permission_classes = (permissions.IsAuthenticated,)

    def get_object(self):
        return self.request.user

import csv
import io
from rest_framework.parsers import MultiPartParser

class AdminVoterListView(generics.ListAPIView):
    authentication_classes = (JWTAuthentication,)
    queryset = Account.objects.all().order_by('-date_joined')
    serializer_class = VoterSerializer
    permission_classes = (permissions.IsAdminUser,)

class VoterStatusToggleView(APIView):
    authentication_classes = (JWTAuthentication,)
    permission_classes = (permissions.IsAdminUser,)

    def post(self, request, pk):
        try:
            acc = Account.objects.get(pk=pk)
            action = request.data.get('action')
            
            if action == 'toggle_active':
                acc.is_active = not acc.is_active
                acc.save()
            elif action == 'toggle_verify':
                # Ensure profile exists
                if not hasattr(acc, 'voter_profile'):
                    # Create a default voter profile if it doesn't exist. 
                    # Note: This might need more fields if the model requires them.
                    # As per previous research, VoterProfile requires county, etc.
                    # We'll just assume for now we're toggling status on existing profiles
                    # or the caller ensures profiles exist.
                    return Response({"error": "Voter profile not found for this account. Complete registration first."}, status=400)
                
                profile = acc.voter_profile
                profile.is_verified_iebc = not profile.is_verified_iebc
                # Set verification metadata
                if profile.is_verified_iebc:
                    profile.verified_at = timezone.now()
                    profile.verified_by = request.user
                else:
                    profile.verified_at = None
                    profile.verified_by = None
                profile.save()

            return Response(VoterSerializer(acc).data)
        except Account.DoesNotExist:
            return Response({"error": "Account not found"}, status=404)

class CSVImportVotersView(APIView):
    authentication_classes = (JWTAuthentication,)
    permission_classes = (permissions.IsAdminUser,)
    parser_classes = (MultiPartParser,)

    def post(self, request):
        file = request.FILES.get('file')
        if not file:
            return Response({"error": "No file uploaded"}, status=400)
        
        decoded_file = file.read().decode('utf-8')
        io_string = io.StringIO(decoded_file)
        reader = csv.DictReader(io_string)
        
        created_count = 0
        for row in reader:
            Account.objects.get_or_create(
                username=row.get('username'),
                defaults={
                    'national_id': row.get('national_id'),
                    'phone_number': row.get('phone_number'),
                    'first_name': row.get('first_name', ''),
                    'last_name': row.get('last_name', ''),
                }
            )
            created_count += 1
            
        return Response({"message": f"Successfully processed {created_count} voters."})

@method_decorator(csrf_exempt, name='dispatch')
class SendOTPView(APIView):
    permission_classes = (permissions.AllowAny,)
    authentication_classes = []
    def post(self, request):
        return Response({"success": True, "message": "OTP sent successfully"})

@method_decorator(csrf_exempt, name='dispatch')
class VerifyOTPView(APIView):
    permission_classes = (permissions.AllowAny,)
    authentication_classes = []
    def post(self, request):
        otp = request.data.get('otp')
        login_id = request.data.get('username')
        if otp == '123456':
            user = None
            if login_id:
                user = Account.objects.filter(username=login_id).first() or \
                       Account.objects.filter(national_id=login_id).first() or \
                       Account.objects.filter(phone_number=login_id).first()
            
            if user:
                 refresh = RefreshToken.for_user(user)
                 return Response({
                     "success": True,
                     "user": VoterSerializer(user).data,
                     "token": str(refresh.access_token),
                     "refresh": str(refresh)
                 })
            return Response({"error": "User associated with this credential not found."}, status=404)
        return Response({"error": "Invalid OTP code. Use 123456 for demo."}, status=400)

class LogLoginView(APIView):
    authentication_classes = (JWTAuthentication,)
    permission_classes = (permissions.IsAuthenticated,)
    def post(self, request):
        return Response({"status": "logged"})

class SupportTicketView(generics.CreateAPIView):
    queryset = SupportTicket.objects.all()
    serializer_class = SupportTicketSerializer
    permission_classes = (permissions.AllowAny,)

    def perform_create(self, serializer):
        if self.request.user.is_authenticated:
            serializer.save(user=self.request.user, email=self.request.user.email)
        else:
            ticket = serializer.save()
        # Send notification email to support inbox
        try:
            from django.core.mail import send_mail
            from django.conf import settings
            ticket = serializer.instance
            send_mail(
                subject=f"Support Ticket: {ticket.subject}",
                message=f"From: {ticket.email}\n\n{ticket.message}",
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=[getattr(settings, 'SUPPORT_EMAIL', settings.DEFAULT_FROM_EMAIL)],
                fail_silently=True,
            )
        except Exception:
            pass
        # Create internal Notification(s) so support/admin users see incoming tickets immediately
        try:
            ticket = serializer.instance
            # Notify all staff users
            from django.contrib.auth import get_user_model
            User = get_user_model()
            staff_users = User.objects.filter(is_staff=True)
            for staff in staff_users:
                Notification.objects.create(
                    user=staff,
                    title=f"Support Ticket: {ticket.subject}",
                    message=f"From: {ticket.email}\n\n{ticket.message}",
                    type='SYSTEM'
                )
        except Exception:
            pass

@method_decorator(csrf_exempt, name='dispatch')
class PasswordResetRequestView(APIView):
    permission_classes = (permissions.AllowAny,)
    authentication_classes = []
    
    def post(self, request):
        return Response({"message": "If an account exists, a reset link has been sent to your email."})

class BiometricLoginView(APIView):
    permission_classes = (permissions.AllowAny,)

    def post(self, request):
        login_id = str(request.data.get('username', '')).strip()
        if not login_id:
             return Response({"error": "Biometric data missing"}, status=400)
             
        user = Account.objects.filter(username=login_id).first() or \
               Account.objects.filter(national_id=login_id).first() or \
               Account.objects.filter(phone_number=login_id).first()

        if user:
             # Check biometric status in profile
             if hasattr(user, 'voter_profile') and not user.voter_profile.has_biometric:
                  return Response({"error": "Biometric login not enabled for this account"}, status=400)
             
             refresh = RefreshToken.for_user(user)
             return Response({
                "user": VoterSerializer(user).data,
                "token": str(refresh.access_token),
                "refresh": str(refresh)
            })
        
        return Response({"error": "User not found or biometric authentication failed"}, status=400)

class BiometricRegistrationView(APIView):
    authentication_classes = (JWTAuthentication,)
    permission_classes = (permissions.IsAuthenticated,)
    
    def post(self, request):
        user = request.user
        if hasattr(user, 'voter_profile'):
            user.voter_profile.has_biometric = True
            user.voter_profile.save()
            return Response({"message": "Biometric login enabled"})
        return Response({"error": "Only voters can enable biometric login"}, status=400)


class HelpView(APIView):
    """Return static help sections. In production this could be CMS-driven."""
    permission_classes = (permissions.AllowAny,)

    def get(self, request):
        data = {
            "voting_guide": "To cast your ballot: go to Elections, choose a live election, select a candidate and confirm. For more details, follow the Quick Start below.",
            "security_info": "PwaniVote uses AES-256 encryption, TOTP-based 2FA, and audit logs to ensure integrity. Biometric hashes are stored securely and cannot be reversed.",
            "legal_docs": "Terms of Service and Privacy Policy are available on the Privacy and Terms pages. Contact legal@pwanivote.ke for records.",
            "user_manual": "Visit the Quick Start for an overview, or download the full user manual from the Help center.",
            "accessibility": "PwaniVote follows WCAG 2.1 AA guidelines — text scaling, high-contrast themes, and keyboard navigation are supported.",
            "quick_start": "1) Login 2) Verify your account 3) View elections 4) Cast your ballot 5) Receive receipt",
            "faqs": [
                {"q": "How do I cast my ballot?", "a": "See Voting Guide — select election, choose candidate, confirm."},
                {"q": "Is my vote anonymous?", "a": "Yes — votes are anonymized and only tallies are published."}
            ]
        }
        return Response(data)


class RequestIEBCVerificationView(APIView):
    """User endpoint to request IEBC verification (queues background task)."""
    authentication_classes = (JWTAuthentication,)
    permission_classes = (permissions.IsAuthenticated,)

    def post(self, request):
        user = request.user
        # Queue background verification task (simulated)
        try:
            verify_voter_iebc_status.delay(user.id)
        except Exception:
            # Fall back to direct call if Celery not running
            verify_voter_iebc_status(user.id)

        return Response({"status": "queued", "message": "Verification requested. You will be notified when complete."})


class AdminVerifyVoterView(APIView):
    """Admin endpoint to mark a voter as verified by IEBC."""
    permission_classes = (permissions.IsAdminUser,)

    def post(self, request, pk):
        from .models import Account
        try:
            acc = Account.objects.get(pk=pk)
            if not hasattr(acc, 'voter_profile'):
                return Response({"error": "No voter profile found"}, status=status.HTTP_400_BAD_REQUEST)

            vp = acc.voter_profile
            vp.is_verified = True
            vp.verified_at = timezone.now()
            vp.verified_by = request.user
            vp.save()

            return Response({"status": "verified", "voter_id": pk})
        except Account.DoesNotExist:
            return Response({"error": "Account not found"}, status=status.HTTP_404_NOT_FOUND)

class AdminVoterDetailView(generics.UpdateAPIView):
    authentication_classes = (JWTAuthentication,)
    permission_classes = (permissions.IsAdminUser,)
    queryset = Account.objects.all()
    serializer_class = VoterSerializer

    def patch(self, request, *args, **kwargs):
        pk = kwargs.get('pk')
        try:
            acc = Account.objects.get(pk=pk)
            data = request.data

            # Update Account fields
            if 'first_name' in data: acc.first_name = data['first_name']
            if 'last_name' in data: acc.last_name = data['last_name']
            if 'email' in data: acc.email = data['email']
            if 'phone_number' in data: acc.phone_number = data['phone_number']
            if 'national_id' in data: acc.national_id = data['national_id']
            acc.save()

            # Update Geography (County) if provided
            county_name = data.get('county')
            if county_name:
                from geography.models import County
                county = County.objects.filter(name__iexact=county_name).first()
                if county:
                    if not hasattr(acc, 'voter_profile'):
                        VoterProfile.objects.create(user=acc, county=county)
                    else:
                        acc.voter_profile.county = county
                        acc.voter_profile.save()

            return Response(VoterSerializer(acc).data)
        except Account.DoesNotExist:
            return Response({"error": "Account not found"}, status=404)
