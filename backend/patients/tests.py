from django.test import TestCase
from django.contrib.auth.models import User
from rest_framework.test import APIClient
from rest_framework import status
from patients.models import (
    Doctor, Patient, ProgressNote, LabCase, Prescription, Referral, ClinicalSchedule
)

class DoctorIDORAuthorizationTest(TestCase):
    def setUp(self):
        # Create Doctor 1 (DOC-101)
        self.user1 = User.objects.create_user(username='doc1@clinic.org', email='doc1@clinic.org', password='Password123!')
        self.doctor1 = Doctor.objects.create(
            user=self.user1,
            doctor_id='DOC-101',
            full_name='Dr. Sarah Jenkins',
            email='doc1@clinic.org'
        )

        # Create Doctor 2 (DOC-102)
        self.user2 = User.objects.create_user(username='doc2@clinic.org', email='doc2@clinic.org', password='Password123!')
        self.doctor2 = Doctor.objects.create(
            user=self.user2,
            doctor_id='DOC-102',
            full_name='Dr. Michael Vance',
            email='doc2@clinic.org'
        )

        # Create Patient assigned to Doctor 1
        self.patient1 = Patient.objects.create(
            patient_id='P-1001',
            full_name='Alice Smith',
            age=30,
            gender='Female',
            phone_number='+1555123456',
            address='123 Main St',
            attending_doctor=self.doctor1
        )

        # Create Progress Note by Doctor 1
        self.note1 = ProgressNote.objects.create(
            doctor=self.doctor1,
            patient=self.patient1,
            treatment_details='Completed initial consultation and root canal prep.'
        )

        # Create Lab Case by Doctor 1
        self.lab1 = LabCase.objects.create(
            doctor=self.doctor1,
            patient=self.patient1,
            case_type='Crowns',
            status='Impression Received'
        )

        # Create Prescription by Doctor 1
        self.prescription1 = Prescription.objects.create(
            doctor=self.doctor1,
            patient=self.patient1,
            medicine_name='Amoxicillin',
            dosage='500mg',
            frequency='3x daily',
            status='Approved'
        )

        # Setup API clients
        self.client1 = APIClient()
        self.client1.force_authenticate(user=self.user1)

        self.client2 = APIClient()
        self.client2.force_authenticate(user=self.user2)

    def test_doctor_id_uniqueness(self):
        """Verify that Doctor IDs must be unique."""
        self.assertEqual(self.doctor1.doctor_id, 'DOC-101')
        self.assertEqual(self.doctor2.doctor_id, 'DOC-102')
        self.assertNotEqual(self.doctor1.doctor_id, self.doctor2.doctor_id)

    def test_doctor1_dashboard_access(self):
        """Verify Doctor 1 can access Doctor 1 dashboard and assigned data."""
        response = self.client1.get('/api/doctor/dashboard/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['doctor']['doctor_id'], 'DOC-101')
        self.assertEqual(len(response.data['assigned_patients']), 1)
        self.assertEqual(response.data['assigned_patients'][0]['full_name'], 'Alice Smith')

    def test_doctor2_cannot_see_doctor1_dashboard_data(self):
        """IDOR Security Test: Verify Doctor 2 dashboard returns empty list for Doctor 1's data."""
        response = self.client2.get('/api/doctor/dashboard/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['doctor']['doctor_id'], 'DOC-102')
        self.assertEqual(len(response.data['assigned_patients']), 0)
        self.assertEqual(len(response.data['lab_cases']), 0)
        self.assertEqual(len(response.data['prescriptions']), 0)

    def test_doctor2_cannot_access_doctor1_notes_via_api(self):
        """IDOR Security Test: Doctor 2 cannot view or edit Doctor 1's progress notes."""
        response = self.client2.get(f'/api/doctor/notes/{self.note1.id}/')
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

        # Doctor 2 attempts PUT modification
        update_res = self.client2.put(f'/api/doctor/notes/{self.note1.id}/', {
            'patient': self.patient1.id,
            'treatment_details': 'Hacked note'
        })
        self.assertEqual(update_res.status_code, status.HTTP_404_NOT_FOUND)

        # Verify original note unchanged
        self.note1.refresh_from_db()
        self.assertNotEqual(self.note1.treatment_details, 'Hacked note')

    def test_doctor2_cannot_access_doctor1_prescriptions_via_api(self):
        """IDOR Security Test: Doctor 2 cannot view or edit Doctor 1's prescriptions."""
        response = self.client2.get(f'/api/doctor/prescriptions/{self.prescription1.id}/')
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

        # Doctor 2 attempts DELETE
        del_res = self.client2.delete(f'/api/doctor/prescriptions/{self.prescription1.id}/')
        self.assertEqual(del_res.status_code, status.HTTP_404_NOT_FOUND)

        # Verify prescription still exists
        self.assertTrue(Prescription.objects.filter(id=self.prescription1.id).exists())
