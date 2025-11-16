from django.contrib import admin
from .models import Consultation


@admin.register(Consultation)
class ConsultationAdmin(admin.ModelAdmin):
    list_display = ['patient', 'consultation_date', 'created_at']
    list_filter = ['consultation_date', 'created_at']
    search_fields = ['patient__name', 'notes', 'diagnosis']
