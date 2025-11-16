import uuid
from django.db import models
from patients.models import Patient
from consultations.models import Consultation


class Invoice(models.Model):
    STATUS_CHOICES = [
        ('unpaid', 'Unpaid'),
        ('paid', 'Paid'),
    ]

    invoice_id = models.UUIDField(default=uuid.uuid4, editable=False, unique=True)
    consultation = models.OneToOneField(
        Consultation,
        on_delete=models.CASCADE,
        related_name='invoice',
        null=True,
        blank=True
    )
    patient = models.ForeignKey(Patient, on_delete=models.CASCADE, related_name='invoices')
    date = models.DateTimeField(auto_now_add=True)
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    description = models.TextField(blank=True, null=True)
    line_items = models.JSONField(default=list)
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='unpaid')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-date']

    def __str__(self):
        return f"Invoice {self.invoice_id} - {self.patient.name}"

    def calculate_total(self):
        """Calculate total from line items"""
        total = sum(item.get('price', 0) for item in self.line_items)
        return total
