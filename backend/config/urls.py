from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from drf_spectacular.views import SpectacularAPIView, SpectacularRedocView, SpectacularSwaggerView

from django.http import JsonResponse

def api_root(request):
    return JsonResponse({
        "message": "Welcome to PwaniVote API",
        "version": "1.0.0",
        "endpoints": {
            "accounts": "/api/accounts/",
            "voters": "/api/voters/",
            "elections": "/api/elections/",
            "candidates": "/api/candidates/",
            "ballots": "/api/ballots/",
            "results": "/api/results/",
            "notifications": "/api/notifications/",
            "audit": "/api/audit/",
            "docs": "/api/docs/"
        }
    })

from django.shortcuts import redirect

urlpatterns = [
    path('', lambda request: redirect('admin/', permanent=False)),
    path('admin/', admin.site.urls),
    path('api/', api_root, name='api-root'),
    path('api/accounts/', include('accounts.urls')),
    path('api/voters/', include('voters.urls')),
    path('api/elections/', include('elections.urls')),
    path('api/candidates/', include('candidates.urls')),
    path('api/ballots/', include('ballots.urls')),
    path('api/results/', include('results.urls')),
    path('api/notifications/', include('notifications.urls')),
    path('api/messaging/', include('messaging.urls')),
    path('api/audit/', include('audit_logs.urls')),
    
    # Documentation
    path('api/schema/', SpectacularAPIView.as_view(), name='schema'),
    path('api/docs/', SpectacularSwaggerView.as_view(url_name='schema'), name='swagger-ui'),
    path('api/redoc/', SpectacularRedocView.as_view(url_name='schema'), name='redoc'),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)
