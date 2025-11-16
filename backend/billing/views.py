from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.response import Response
from django.http import HttpResponse, JsonResponse
from django.template.loader import render_to_string
from .models import Invoice
from .serializers import InvoiceSerializer, CreateInvoiceSerializer
from consultations.models import Consultation
from .pdf_generator import generate_invoice_pdf


class InvoiceViewSet(viewsets.ModelViewSet):
    """
    ViewSet for Invoice CRUD operations
    """
    serializer_class = InvoiceSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        """Filter invoices by doctor's patients"""
        patient_id = self.request.query_params.get('patient_id')
        queryset = Invoice.objects.filter(patient__doctor=self.request.user)

        if patient_id:
            queryset = queryset.filter(patient_id=patient_id)

        return queryset

    @action(detail=True, methods=['get'])
    def pdf(self, request, pk=None):
        """
        Generate and download invoice as PDF.
        GET /api/invoices/{id}/pdf/
        """
        invoice = self.get_object()

        # Verify the invoice belongs to doctor's patient
        if invoice.patient.doctor != request.user:
            return Response(
                {'error': 'You do not have permission to access this invoice'},
                status=status.HTTP_403_FORBIDDEN
            )

        try:
            pdf_buffer = generate_invoice_pdf(invoice)

            response = HttpResponse(pdf_buffer.getvalue(), content_type='application/pdf')
            response['Content-Disposition'] = f'attachment; filename="invoice_{invoice.invoice_id}.pdf"'

            return response

        except Exception as e:
            return Response(
                {'error': f'PDF generation failed: {str(e)}'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

    @action(detail=True, methods=['get'])
    def html(self, request, pk=None):
        """
        Get print-friendly HTML version of invoice.
        GET /api/invoices/{id}/html/
        """
        invoice = self.get_object()

        # Verify the invoice belongs to doctor's patient
        if invoice.patient.doctor != request.user:
            return Response(
                {'error': 'You do not have permission to access this invoice'},
                status=status.HTTP_403_FORBIDDEN
            )

        from django.conf import settings

        context = {
            'invoice': invoice,
            'clinic_name': settings.CLINIC_NAME,
            'clinic_address': settings.CLINIC_ADDRESS,
            'clinic_phone': settings.CLINIC_PHONE,
            'clinic_email': settings.CLINIC_EMAIL,
        }

        html_content = render_to_string('billing/invoice_print.html', context)
        return HttpResponse(html_content)


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def create_invoice(request):
    """
    Create a new invoice for a consultation.
    POST /api/invoices/create/
    Body: {
        "consultation_id": 1,
        "line_items": [{"name": "Consultation", "price": 100}],
        "description": "...",
        "status": "unpaid"
    }
    """
    serializer = CreateInvoiceSerializer(data=request.data)

    if not serializer.is_valid():
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    consultation_id = serializer.validated_data['consultation_id']

    # Get consultation and verify ownership
    try:
        consultation = Consultation.objects.get(id=consultation_id)
    except Consultation.DoesNotExist:
        return Response(
            {'error': 'Consultation not found'},
            status=status.HTTP_404_NOT_FOUND
        )

    if consultation.patient.doctor != request.user:
        return Response(
            {'error': 'You do not have permission to create invoice for this consultation'},
            status=status.HTTP_403_FORBIDDEN
        )

    # Check if invoice already exists for this consultation
    if hasattr(consultation, 'invoice'):
        return Response(
            {'error': 'Invoice already exists for this consultation'},
            status=status.HTTP_400_BAD_REQUEST
        )

    # Calculate total amount
    line_items = serializer.validated_data['line_items']
    total_amount = sum(float(item['price']) for item in line_items)

    # Create invoice
    invoice = Invoice.objects.create(
        consultation=consultation,
        patient=consultation.patient,
        amount=total_amount,
        description=serializer.validated_data.get('description', ''),
        line_items=line_items,
        status=serializer.validated_data.get('status', 'unpaid')
    )

    response_serializer = InvoiceSerializer(invoice)
    return Response(response_serializer.data, status=status.HTTP_201_CREATED)
