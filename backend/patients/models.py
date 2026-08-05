import re
from django.db import models
from django.contrib.auth.models import User

class Doctor(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='doctor', null=True, blank=True)
    doctor_id = models.CharField(max_length=20, unique=True)
    full_name = models.CharField(max_length=150)
    role = models.CharField(max_length=100, default='Chief Radiologist')
    specialty = models.CharField(max_length=100, default='Maxillofacial Radiology')
    email = models.EmailField(max_length=100)
    phone_number = models.CharField(max_length=20, default='+1 (555) 234-5678')
    department = models.CharField(max_length=100, default='Department of Dental Radiology')
    clinic_facility_name = models.CharField(max_length=150, default='Dental Healthcare AI Center')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.doctor_id} - {self.full_name}"

    @classmethod
    def generate_next_doctor_id(cls):
        existing_ids = cls.objects.values_list('doctor_id', flat=True)
        max_num = 100
        for did in existing_ids:
            match = re.search(r'DOC-(\d+)', str(did))
            if match:
                num = int(match.group(1))
                if num > max_num:
                    max_num = num
        return f"DOC-{max_num + 1}"

class Patient(models.Model):
    GENDER_CHOICES = [
        ('Male', 'Male'),
        ('Female', 'Female'),
        ('Other', 'Other'),
    ]

    patient_id = models.CharField(max_length=20, unique=True)
    full_name = models.CharField(max_length=150)
    age = models.PositiveIntegerField()
    gender = models.CharField(max_length=10, choices=GENDER_CHOICES)
    phone_number = models.CharField(max_length=15)
    address = models.TextField()
    attending_doctor = models.ForeignKey(
        Doctor,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='patients'
    )
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.patient_id} - {self.full_name}"

class Medicine(models.Model):
    patient = models.ForeignKey(
        Patient,
        on_delete=models.CASCADE,
        related_name='medicines'
    )
    name = models.CharField(max_length=150)
    dosage = models.CharField(max_length=100)
    frequency = models.CharField(max_length=100)
    start_date = models.DateField(null=True, blank=True)
    end_date = models.DateField(null=True, blank=True)
    notes = models.TextField(blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.name} ({self.dosage}) - {self.patient.full_name}"

class ClinicalSchedule(models.Model):
    STATUS_CHOICES = [
        ('In Chair', 'In Chair'),
        ('Waiting', 'Waiting'),
        ('Next', 'Next'),
        ('Completed', 'Completed'),
    ]

    doctor = models.ForeignKey(Doctor, on_delete=models.CASCADE, related_name='schedules')
    patient = models.ForeignKey(Patient, on_delete=models.CASCADE, related_name='schedules')
    scheduled_time = models.DateTimeField()
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='Waiting')
    treatment_type = models.CharField(max_length=100, default='Checkup')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.doctor.full_name} - {self.patient.full_name} ({self.status})"

class PatientAlert(models.Model):
    patient = models.ForeignKey(Patient, on_delete=models.CASCADE, related_name='alerts')
    alert_type = models.CharField(max_length=100)  # e.g. High Blood Pressure, Allergies, Diabetes
    notes = models.TextField(blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.patient.full_name}: {self.alert_type}"

class ProgressNote(models.Model):
    doctor = models.ForeignKey(Doctor, on_delete=models.CASCADE, related_name='progress_notes')
    patient = models.ForeignKey(Patient, on_delete=models.CASCADE, related_name='progress_notes')
    treatment_details = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Note by {self.doctor.full_name} for {self.patient.full_name} on {self.created_at.strftime('%Y-%m-%d')}"

class LabCase(models.Model):
    CASE_TYPE_CHOICES = [
        ('Crowns', 'Crowns'),
        ('Bridges', 'Bridges'),
        ('Aligners', 'Aligners'),
    ]

    doctor = models.ForeignKey(Doctor, on_delete=models.CASCADE, related_name='lab_cases')
    patient = models.ForeignKey(Patient, on_delete=models.CASCADE, related_name='lab_cases')
    case_type = models.CharField(max_length=50, choices=CASE_TYPE_CHOICES)
    status = models.CharField(max_length=50, default='Impression Received')
    sent_date = models.DateField(auto_now_add=True)
    due_date = models.DateField(null=True, blank=True)

    def __str__(self):
        return f"{self.case_type} ({self.status}) - {self.patient.full_name}"

class Prescription(models.Model):
    STATUS_CHOICES = [
        ('Draft', 'Draft'),
        ('Approved', 'Approved'),
        ('Signed', 'Signed'),
        ('Sent', 'Sent'),
    ]

    doctor = models.ForeignKey(Doctor, on_delete=models.CASCADE, related_name='prescriptions')
    patient = models.ForeignKey(Patient, on_delete=models.CASCADE, related_name='prescriptions')
    medicine_name = models.CharField(max_length=150)
    dosage = models.CharField(max_length=100)
    frequency = models.CharField(max_length=100)
    instructions = models.TextField(blank=True, default='')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='Draft')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.medicine_name} for {self.patient.full_name} by {self.doctor.full_name}"

class Referral(models.Model):
    STATUS_CHOICES = [
        ('Pending', 'Pending'),
        ('Sent', 'Sent'),
        ('Accepted', 'Accepted'),
    ]

    doctor = models.ForeignKey(Doctor, on_delete=models.CASCADE, related_name='referrals')
    patient = models.ForeignKey(Patient, on_delete=models.CASCADE, related_name='referrals')
    specialist_type = models.CharField(max_length=100)  # e.g., Oral Surgeon, Orthodontist, Periodontist
    notes = models.TextField(blank=True, default='')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='Pending')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Referral to {self.specialist_type} for {self.patient.full_name}"

class DoctorPerformance(models.Model):
    doctor = models.OneToOneField(Doctor, on_delete=models.CASCADE, related_name='performance')
    daily_production = models.DecimalField(max_digits=10, decimal_places=2, default=0.00)
    monthly_production = models.DecimalField(max_digits=10, decimal_places=2, default=0.00)
    production_goal = models.DecimalField(max_digits=10, decimal_places=2, default=0.00)
    active_treatment_hours = models.FloatField(default=0.0)
    scheduled_hours = models.FloatField(default=0.0)

    def __str__(self):
        return f"Performance metrics for {self.doctor.full_name}"
