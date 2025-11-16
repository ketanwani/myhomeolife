from rest_framework import serializers
from .models import Invoice
from patients.serializers import PatientListSerializer
from consultations.serializers import ConsultationListSerializer


class InvoiceSerializer(serializers.ModelSerializer):
    patient_details = PatientListSerializer(source='patient', read_only=True)
    consultation_details = ConsultationListSerializer(source='consultation', read_only=True)
    invoice_number = serializers.CharField(source='invoice_id', read_only=True)

    class Meta:
        model = Invoice
        fields = [
            'id', 'invoice_id', 'invoice_number', 'consultation', 'consultation_details',
            'patient', 'patient_details', 'date', 'amount', 'description',
            'line_items', 'status', 'created_at', 'updated_at'
        ]
        read_only_fields = ['invoice_id', 'date', 'created_at', 'updated_at']


class CreateInvoiceSerializer(serializers.Serializer):
    consultation_id = serializers.IntegerField(required=True)
    line_items = serializers.ListField(
        child=serializers.DictField(),
        required=True
    )
    description = serializers.CharField(required=False, allow_blank=True)
    status = serializers.ChoiceField(choices=['unpaid', 'paid'], default='unpaid')

    def validate_line_items(self, value):
        for item in value:
            if 'name' not in item or 'price' not in item:
                raise serializers.ValidationError("Each line item must have 'name' and 'price'")
            try:
                float(item['price'])
            except (ValueError, TypeError):
                raise serializers.ValidationError("Price must be a valid number")
        return value
