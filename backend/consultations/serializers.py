from rest_framework import serializers
from .models import Consultation
from patients.serializers import PatientListSerializer


class ConsultationSerializer(serializers.ModelSerializer):
    patient_details = PatientListSerializer(source='patient', read_only=True)

    class Meta:
        model = Consultation
        fields = [
            'id', 'patient', 'patient_details', 'consultation_date', 'notes',
            'diagnosis', 'ai_summary', 'ai_key_symptoms', 'ai_suggested_rubrics',
            'ai_suggested_remedies', 'final_prescribed_remedies',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['created_at', 'updated_at']


class ConsultationListSerializer(serializers.ModelSerializer):
    patient_name = serializers.CharField(source='patient.name', read_only=True)

    class Meta:
        model = Consultation
        fields = ['id', 'patient', 'patient_name', 'consultation_date', 'diagnosis', 'created_at']


class AIAnalysisSerializer(serializers.Serializer):
    notes = serializers.CharField(required=True)


class AIResponseSerializer(serializers.Serializer):
    summary = serializers.CharField()
    key_symptoms = serializers.ListField(child=serializers.CharField())
    suggested_rubrics = serializers.ListField(child=serializers.CharField())
    suggested_remedies = serializers.ListField(child=serializers.CharField())
