"""
Django management command to seed the database with demo data
Usage: python manage.py seed_demo_data
"""

from django.core.management.base import BaseCommand
from django.contrib.auth.models import User
from django.utils import timezone
from datetime import timedelta
from patients.models import Patient
from consultations.models import Consultation
from billing.models import Invoice


class Command(BaseCommand):
    help = 'Seeds the database with demo data for testing'

    def add_arguments(self, parser):
        parser.add_argument(
            '--clear',
            action='store_true',
            help='Clear existing demo data before seeding',
        )

    def handle(self, *args, **options):
        if options['clear']:
            self.stdout.write('Clearing existing demo data...')
            # Don't delete superusers
            User.objects.filter(is_superuser=False).delete()
            self.stdout.write(self.style.SUCCESS('✓ Demo data cleared'))

        self.stdout.write('Seeding database with demo data...')

        # Create demo doctor
        doctor, created = User.objects.get_or_create(
            username='demo_doctor',
            defaults={
                'email': 'doctor@homeocare.demo',
                'first_name': 'Dr. John',
                'last_name': 'Smith',
            }
        )
        if created:
            doctor.set_password('demo123')
            doctor.save()
            self.stdout.write(self.style.SUCCESS('✓ Created demo doctor (username: demo_doctor, password: demo123)'))
        else:
            self.stdout.write('✓ Demo doctor already exists')

        # Create demo patients
        patients_data = [
            {
                'name': 'Sarah Johnson',
                'age': 35,
                'gender': 'F',
                'phone': '555-0101',
                'address': '123 Oak Street, Springfield',
                'notes': 'Regular patient, prefers natural remedies'
            },
            {
                'name': 'Michael Chen',
                'age': 42,
                'gender': 'M',
                'phone': '555-0102',
                'address': '456 Maple Ave, Springfield',
                'notes': 'History of migraines'
            },
            {
                'name': 'Emily Rodriguez',
                'age': 28,
                'gender': 'F',
                'phone': '555-0103',
                'address': '789 Pine Road, Springfield',
                'notes': 'Sensitive to strong medications'
            },
            {
                'name': 'Robert Taylor',
                'age': 55,
                'gender': 'M',
                'phone': '555-0104',
                'address': '321 Elm Street, Springfield',
                'notes': 'Chronic anxiety issues'
            },
            {
                'name': 'Lisa Anderson',
                'age': 31,
                'gender': 'F',
                'phone': '555-0105',
                'address': '654 Birch Lane, Springfield',
                'notes': 'New patient, referred by friend'
            },
        ]

        patients = []
        for patient_data in patients_data:
            patient, created = Patient.objects.get_or_create(
                doctor=doctor,
                name=patient_data['name'],
                defaults=patient_data
            )
            patients.append(patient)
            if created:
                self.stdout.write(f'  ✓ Created patient: {patient.name}')

        # Create demo consultations
        consultations_data = [
            {
                'patient': patients[0],
                'days_ago': 7,
                'notes': '''Patient complains of severe headache for 3 days.

Pain is throbbing, located in temples, worse in morning.
Accompanied by nausea and sensitivity to light.
Patient appears anxious and restless.
Sleep disturbed due to pain.
Symptoms worse from stress and lack of sleep.''',
                'diagnosis': 'Migraine headache with anxiety',
                'remedies': ['Belladonna 30C', 'Nux Vomica 200C']
            },
            {
                'patient': patients[1],
                'days_ago': 5,
                'notes': '''Follow-up visit for chronic headaches.

Headaches have reduced in frequency.
Still experiences tension in neck and shoulders.
Stress at work continues to be a trigger.
Sleep quality has improved.''',
                'diagnosis': 'Chronic tension headache',
                'remedies': ['Bryonia 200C', 'Gelsemium 30C']
            },
            {
                'patient': patients[2],
                'days_ago': 3,
                'notes': '''Patient presents with digestive issues.

Nausea after meals, bloating, gas.
Loss of appetite for past week.
Stress from recent job change.
Bowel movements irregular.''',
                'diagnosis': 'Functional dyspepsia',
                'remedies': ['Nux Vomica 30C', 'Pulsatilla 200C']
            },
            {
                'patient': patients[3],
                'days_ago': 2,
                'notes': '''Acute anxiety episode.

Constant worry, difficulty concentrating.
Palpitations, sweating, trembling.
Fear of public speaking, upcoming presentation.
Sleep affected, frequent waking.''',
                'diagnosis': 'Acute anxiety disorder',
                'remedies': ['Argentum Nitricum 200C', 'Gelsemium 30C']
            },
            {
                'patient': patients[4],
                'days_ago': 1,
                'notes': '''Initial consultation - general health assessment.

Patient is generally healthy, seeking preventive care.
Occasional seasonal allergies.
Wants to improve overall vitality.
Good sleep, regular exercise.''',
                'diagnosis': 'General wellness consultation',
                'remedies': ['Sulphur 200C']
            },
        ]

        consultations = []
        for consult_data in consultations_data:
            consultation_date = timezone.now() - timedelta(days=consult_data['days_ago'])
            consultation, created = Consultation.objects.get_or_create(
                patient=consult_data['patient'],
                consultation_date=consultation_date,
                defaults={
                    'notes': consult_data['notes'],
                    'diagnosis': consult_data['diagnosis'],
                    'final_prescribed_remedies': consult_data['remedies'],
                    'ai_summary': f"Patient presents with {consult_data['diagnosis'].lower()}.",
                    'ai_key_symptoms': ['Headache', 'Anxiety', 'Nausea'],  # Simplified
                    'ai_suggested_rubrics': [
                        'MIND - ANXIETY',
                        'HEAD - PAIN - general',
                        'STOMACH - NAUSEA'
                    ],
                    'ai_suggested_remedies': consult_data['remedies']
                }
            )
            consultations.append(consultation)
            if created:
                self.stdout.write(f'  ✓ Created consultation for: {consult_data["patient"].name}')

        # Create demo invoices
        invoices_data = [
            {
                'consultation': consultations[0],
                'line_items': [
                    {'name': 'Initial Consultation', 'price': 100.00},
                    {'name': 'Remedies - Belladonna 30C', 'price': 25.00},
                    {'name': 'Remedies - Nux Vomica 200C', 'price': 30.00},
                ],
                'status': 'paid'
            },
            {
                'consultation': consultations[1],
                'line_items': [
                    {'name': 'Follow-up Consultation', 'price': 75.00},
                    {'name': 'Remedies - Bryonia 200C', 'price': 30.00},
                ],
                'status': 'paid'
            },
            {
                'consultation': consultations[2],
                'line_items': [
                    {'name': 'Consultation', 'price': 100.00},
                    {'name': 'Remedies - Nux Vomica 30C', 'price': 25.00},
                    {'name': 'Remedies - Pulsatilla 200C', 'price': 30.00},
                ],
                'status': 'unpaid'
            },
            {
                'consultation': consultations[3],
                'line_items': [
                    {'name': 'Urgent Consultation', 'price': 125.00},
                    {'name': 'Remedies - Argentum Nitricum 200C', 'price': 35.00},
                ],
                'status': 'unpaid'
            },
        ]

        for invoice_data in invoices_data:
            total = sum(item['price'] for item in invoice_data['line_items'])
            invoice, created = Invoice.objects.get_or_create(
                consultation=invoice_data['consultation'],
                defaults={
                    'patient': invoice_data['consultation'].patient,
                    'amount': total,
                    'line_items': invoice_data['line_items'],
                    'status': invoice_data['status'],
                    'description': f'Services for consultation on {invoice_data["consultation"].consultation_date.strftime("%Y-%m-%d")}'
                }
            )
            if created:
                self.stdout.write(f'  ✓ Created invoice for: {invoice_data["consultation"].patient.name}')

        self.stdout.write(self.style.SUCCESS('\n✅ Demo data seeding complete!'))
        self.stdout.write('\nDemo credentials:')
        self.stdout.write('  Username: demo_doctor')
        self.stdout.write('  Password: demo123')
        self.stdout.write('\nCreated:')
        self.stdout.write(f'  • {len(patients)} patients')
        self.stdout.write(f'  • {len(consultations)} consultations')
        self.stdout.write(f'  • {len(invoices_data)} invoices')
        self.stdout.write('')
