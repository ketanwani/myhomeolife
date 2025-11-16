from io import BytesIO
from reportlab.lib.pagesizes import letter, A4
from reportlab.lib import colors
from reportlab.lib.units import inch
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_RIGHT
from django.conf import settings
from datetime import datetime


def generate_invoice_pdf(invoice):
    """
    Generate a PDF invoice using ReportLab.
    Returns a BytesIO buffer containing the PDF.
    """
    buffer = BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=letter, topMargin=0.5 * inch, bottomMargin=0.5 * inch)

    # Container for PDF elements
    elements = []

    # Styles
    styles = getSampleStyleSheet()
    title_style = ParagraphStyle(
        'CustomTitle',
        parent=styles['Heading1'],
        fontSize=24,
        textColor=colors.HexColor('#1e40af'),
        spaceAfter=30,
        alignment=TA_CENTER
    )

    heading_style = ParagraphStyle(
        'CustomHeading',
        parent=styles['Heading2'],
        fontSize=14,
        textColor=colors.HexColor('#1e40af'),
        spaceAfter=12,
    )

    normal_style = styles['Normal']
    small_style = ParagraphStyle(
        'Small',
        parent=styles['Normal'],
        fontSize=9,
        textColor=colors.HexColor('#6b7280')
    )

    # Title
    title = Paragraph(settings.CLINIC_NAME, title_style)
    elements.append(title)

    # Clinic details
    clinic_info = f"""
    <para alignment="center">
    {settings.CLINIC_ADDRESS}<br/>
    Phone: {settings.CLINIC_PHONE} | Email: {settings.CLINIC_EMAIL}
    </para>
    """
    elements.append(Paragraph(clinic_info, small_style))
    elements.append(Spacer(1, 0.3 * inch))

    # Invoice header
    invoice_header = Paragraph(f"<b>INVOICE</b>", heading_style)
    elements.append(invoice_header)

    # Invoice details table
    invoice_info_data = [
        ['Invoice Number:', str(invoice.invoice_id)],
        ['Date:', invoice.date.strftime('%B %d, %Y')],
        ['Status:', invoice.status.upper()],
    ]

    invoice_info_table = Table(invoice_info_data, colWidths=[2 * inch, 4 * inch])
    invoice_info_table.setStyle(TableStyle([
        ('FONT', (0, 0), (-1, -1), 'Helvetica', 10),
        ('FONT', (0, 0), (0, -1), 'Helvetica-Bold', 10),
        ('TEXTCOLOR', (0, 0), (-1, -1), colors.black),
        ('VALIGN', (0, 0), (-1, -1), 'TOP'),
        ('TOPPADDING', (0, 0), (-1, -1), 3),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 3),
    ]))
    elements.append(invoice_info_table)
    elements.append(Spacer(1, 0.3 * inch))

    # Patient details
    patient_header = Paragraph("<b>Patient Details</b>", heading_style)
    elements.append(patient_header)

    patient_info_data = [
        ['Name:', invoice.patient.name],
        ['Age/Gender:', f"{invoice.patient.age} / {invoice.patient.get_gender_display()}"],
        ['Phone:', invoice.patient.phone],
    ]

    if invoice.patient.address:
        patient_info_data.append(['Address:', invoice.patient.address])

    patient_info_table = Table(patient_info_data, colWidths=[2 * inch, 4 * inch])
    patient_info_table.setStyle(TableStyle([
        ('FONT', (0, 0), (-1, -1), 'Helvetica', 10),
        ('FONT', (0, 0), (0, -1), 'Helvetica-Bold', 10),
        ('TEXTCOLOR', (0, 0), (-1, -1), colors.black),
        ('VALIGN', (0, 0), (-1, -1), 'TOP'),
        ('TOPPADDING', (0, 0), (-1, -1), 3),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 3),
    ]))
    elements.append(patient_info_table)
    elements.append(Spacer(1, 0.3 * inch))

    # Consultation details
    if invoice.consultation:
        consult_header = Paragraph("<b>Consultation Details</b>", heading_style)
        elements.append(consult_header)

        consult_date = invoice.consultation.consultation_date.strftime('%B %d, %Y at %I:%M %p')
        consult_info_data = [
            ['Consultation Date:', consult_date],
        ]

        if invoice.consultation.diagnosis:
            consult_info_data.append(['Diagnosis:', invoice.consultation.diagnosis])

        # Prescribed remedies
        if invoice.consultation.final_prescribed_remedies:
            remedies = ', '.join(invoice.consultation.final_prescribed_remedies)
            consult_info_data.append(['Prescribed Remedies:', remedies])

        consult_info_table = Table(consult_info_data, colWidths=[2 * inch, 4 * inch])
        consult_info_table.setStyle(TableStyle([
            ('FONT', (0, 0), (-1, -1), 'Helvetica', 10),
            ('FONT', (0, 0), (0, -1), 'Helvetica-Bold', 10),
            ('TEXTCOLOR', (0, 0), (-1, -1), colors.black),
            ('VALIGN', (0, 0), (-1, -1), 'TOP'),
            ('TOPPADDING', (0, 0), (-1, -1), 3),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 3),
        ]))
        elements.append(consult_info_table)
        elements.append(Spacer(1, 0.3 * inch))

    # Line items
    items_header = Paragraph("<b>Services</b>", heading_style)
    elements.append(items_header)

    # Build line items table
    line_items_data = [['Description', 'Amount']]

    for item in invoice.line_items:
        line_items_data.append([
            item.get('name', ''),
            f"${float(item.get('price', 0)):.2f}"
        ])

    # Add total
    line_items_data.append(['', ''])  # Empty row
    line_items_data.append(['TOTAL', f"${float(invoice.amount):.2f}"])

    line_items_table = Table(line_items_data, colWidths=[4.5 * inch, 1.5 * inch])
    line_items_table.setStyle(TableStyle([
        # Header row
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#1e40af')),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
        ('FONT', (0, 0), (-1, 0), 'Helvetica-Bold', 11),
        ('ALIGN', (1, 0), (1, 0), 'RIGHT'),

        # Data rows
        ('FONT', (0, 1), (-1, -3), 'Helvetica', 10),
        ('ALIGN', (1, 1), (1, -1), 'RIGHT'),
        ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),

        # Total row
        ('FONT', (0, -1), (-1, -1), 'Helvetica-Bold', 12),
        ('BACKGROUND', (0, -1), (-1, -1), colors.HexColor('#e5e7eb')),
        ('LINEABOVE', (0, -1), (-1, -1), 2, colors.HexColor('#1e40af')),

        # Grid
        ('GRID', (0, 0), (-1, -3), 0.5, colors.grey),
        ('TOPPADDING', (0, 0), (-1, -1), 8),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 8),
    ]))
    elements.append(line_items_table)

    # Description if any
    if invoice.description:
        elements.append(Spacer(1, 0.3 * inch))
        desc_header = Paragraph("<b>Notes</b>", heading_style)
        elements.append(desc_header)
        description = Paragraph(invoice.description, normal_style)
        elements.append(description)

    # Footer
    elements.append(Spacer(1, 0.5 * inch))
    footer_text = """
    <para alignment="center">
    <i>Thank you for choosing our services!</i><br/>
    This is a computer-generated invoice.
    </para>
    """
    elements.append(Paragraph(footer_text, small_style))

    # Build PDF
    doc.build(elements)

    buffer.seek(0)
    return buffer
