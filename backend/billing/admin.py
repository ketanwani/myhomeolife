from django.contrib import admin
from .models import Invoice


@admin.register(Invoice)
class InvoiceAdmin(admin.ModelAdmin):
    list_display = ['invoice_id', 'patient', 'amount', 'status', 'date']
    list_filter = ['status', 'date']
    search_fields = ['invoice_id', 'patient__name']
    readonly_fields = ['invoice_id']
