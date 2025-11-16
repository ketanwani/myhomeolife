"""
Health check and utility views for HomeoCare
"""

from django.http import JsonResponse
from django.db import connection
from django.conf import settings
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
import sys


@api_view(['GET'])
@permission_classes([AllowAny])
def health_check(request):
    """
    Health check endpoint for monitoring
    Returns 200 if application is healthy
    """
    health_status = {
        'status': 'healthy',
        'service': 'homeocare-backend',
        'version': '1.0.0',
    }

    # Check database connection
    try:
        with connection.cursor() as cursor:
            cursor.execute('SELECT 1')
        health_status['database'] = 'connected'
    except Exception as e:
        health_status['status'] = 'unhealthy'
        health_status['database'] = 'disconnected'
        health_status['error'] = str(e)
        return JsonResponse(health_status, status=503)

    return JsonResponse(health_status)


@api_view(['GET'])
@permission_classes([AllowAny])
def system_info(request):
    """
    System information endpoint
    """
    info = {
        'python_version': sys.version,
        'django_version': settings.VERSION if hasattr(settings, 'VERSION') else 'Unknown',
        'debug_mode': settings.DEBUG,
        'allowed_hosts': settings.ALLOWED_HOSTS,
    }
    return JsonResponse(info)
