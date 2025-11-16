from django.db import models
from patients.models import Patient


class Consultation(models.Model):
    patient = models.ForeignKey(Patient, on_delete=models.CASCADE, related_name='consultations')
    consultation_date = models.DateTimeField()
    notes = models.TextField()
    diagnosis = models.TextField(blank=True, null=True)

    # AI-generated fields
    ai_summary = models.TextField(blank=True, null=True)
    ai_key_symptoms = models.JSONField(blank=True, null=True)
    ai_suggested_rubrics = models.JSONField(blank=True, null=True)
    ai_suggested_remedies = models.JSONField(blank=True, null=True)

    # Final prescribed remedies
    final_prescribed_remedies = models.JSONField(blank=True, null=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-consultation_date']

    def __str__(self):
        return f"Consultation for {self.patient.name} on {self.consultation_date.strftime('%Y-%m-%d')}"
