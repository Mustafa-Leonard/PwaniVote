from django.urls import path
from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
    TokenVerifyView,
    TokenBlacklistView,
)
from .views import (
    RegisterView, LoginView, ProfileView, AdminVoterListView, 
    VoterStatusToggleView, CSVImportVotersView,
    SendOTPView, VerifyOTPView, LogLoginView,
    SupportTicketView, PasswordResetRequestView, BiometricLoginView, BiometricRegistrationView,
    HelpView, RequestIEBCVerificationView, AdminVerifyVoterView, AdminVoterDetailView
)


urlpatterns = [
    # JWT Authentication Endpoints
    path('token/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('token/verify/', TokenVerifyView.as_view(), name='token_verify'),
    path('token/blacklist/', TokenBlacklistView.as_view(), name='token_blacklist'),
    
    # Legacy/Custom Authentication (keep for backward compatibility)
    path('register/', RegisterView.as_view(), name='register'),
    path('login/', LoginView.as_view(), name='login'),
    path('profile/', ProfileView.as_view(), name='profile'),
    
    # New Features
    path('pass-reset-request/', PasswordResetRequestView.as_view(), name='pass-reset-request'),
    path('contact-support/', SupportTicketView.as_view(), name='contact-support'),
    path('biometric-login/', BiometricLoginView.as_view(), name='biometric-login'),
    path('biometric-register/', BiometricRegistrationView.as_view(), name='biometric-register'),
    
    # OTP/2FA
    path('send-otp/', SendOTPView.as_view(), name='send-otp'),
    path('verify-otp/', VerifyOTPView.as_view(), name='verify-otp'),
    path('log-login/', LogLoginView.as_view(), name='log-login'),
    
    # Admin tools
    path('admin/voters/', AdminVoterListView.as_view(), name='admin-voters'),
    path('admin/voters/<int:pk>/', AdminVoterDetailView.as_view(), name='admin-voter-detail'),
    path('admin/voters/<int:pk>/toggle/', VoterStatusToggleView.as_view(), name='admin-voter-toggle'),
    path('admin/voters/import/', CSVImportVotersView.as_view(), name='admin-voter-import'),
    # IEBC Verification
    path('request-iebc-verification/', RequestIEBCVerificationView.as_view(), name='request-iebc-verification'),
    path('admin/voters/<int:pk>/verify/', AdminVerifyVoterView.as_view(), name='admin-voter-verify'),
    path('help/', HelpView.as_view(), name='help'),
]
