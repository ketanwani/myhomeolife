from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Consultation
from .serializers import (
    ConsultationSerializer,
    ConsultationListSerializer,
    AIAnalysisSerializer,
    AIResponseSerializer
)
from ai_assistant.service import analyze_consultation
from patients.models import Patient


class ConsultationViewSet(viewsets.ModelViewSet):
    """
    ViewSet for Consultation CRUD operations
    """
    serializer_class = ConsultationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        """Filter consultations by doctor's patients"""
        patient_id = self.request.query_params.get('patient_id')
        queryset = Consultation.objects.filter(patient__doctor=self.request.user)

        if patient_id:
            queryset = queryset.filter(patient_id=patient_id)

        return queryset

    def get_serializer_class(self):
        """Use list serializer for list action"""
        if self.action == 'list':
            return ConsultationListSerializer
        return ConsultationSerializer

    @action(detail=True, methods=['post'])
    def analyze(self, request, pk=None):
        """
        Run AI analysis on consultation notes.
        POST /api/consultations/{id}/analyze/
        """
        consultation = self.get_object()

        # Verify the consultation belongs to doctor's patient
        if consultation.patient.doctor != request.user:
            return Response(
                {'error': 'You do not have permission to analyze this consultation'},
                status=status.HTTP_403_FORBIDDEN
            )

        # Get the notes from consultation
        notes = consultation.notes

        if not notes:
            return Response(
                {'error': 'Consultation notes are empty'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Run AI analysis
        try:
            ai_result = analyze_consultation(notes)

            # Update consultation with AI results
            consultation.ai_summary = ai_result['summary']
            consultation.ai_key_symptoms = ai_result['key_symptoms']
            consultation.ai_suggested_rubrics = ai_result['suggested_rubrics']
            consultation.ai_suggested_remedies = ai_result['suggested_remedies']
            consultation.save()

            # Return the updated consultation
            serializer = self.get_serializer(consultation)
            return Response(serializer.data)

        except Exception as e:
            return Response(
                {'error': f'AI analysis failed: {str(e)}'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

    @action(detail=False, methods=['post'])
    def preview_analysis(self, request):
        """
        Preview AI analysis without saving to database.
        POST /api/consultations/preview_analysis/
        Body: { "notes": "..." }
        """
        serializer = AIAnalysisSerializer(data=request.data)

        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        notes = serializer.validated_data['notes']

        try:
            ai_result = analyze_consultation(notes)
            response_serializer = AIResponseSerializer(ai_result)
            return Response(response_serializer.data)

        except Exception as e:
            return Response(
                {'error': f'AI analysis failed: {str(e)}'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
