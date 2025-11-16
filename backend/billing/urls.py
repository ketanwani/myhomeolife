from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import InvoiceViewSet, create_invoice

router = DefaultRouter()
router.register(r'', InvoiceViewSet, basename='invoice')

urlpatterns = [
    path('create/', create_invoice, name='create_invoice'),
    path('', include(router.urls)),
]
