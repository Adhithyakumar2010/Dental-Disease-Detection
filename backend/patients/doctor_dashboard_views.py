from rest_framework import viewsets, status, permissions
from rest_framework.views import APIView
from rest_framework.response import Response
from .models import (
    Doctor, Patient, ClinicalSchedule, PatientAlert,
    ProgressNote, LabCase, Prescription, Referral, DoctorPerformance, Medicine
)
from .serializers import (
    DoctorSerializer, PatientSerializer, MedicineSerializer
)
from predictions.models import Prediction
from predictions.serializers import PredictionSerializer
from reports.models import Report
from reports.serializers import ReportSerializer
from rest_framework import serializers

# Serializers for Clinical Models
class ClinicalScheduleSerializer(serializers.ModelSerializer):
    patient_name = serializers.ReadOnlyField(source='patient.full_name')
    patient_id = serializers.ReadOnlyField(source='patient.patient_id')

    class Meta:
        model = ClinicalSchedule
        fields = '__all__'
        read_only_fields = ('doctor',)

class PatientAlertSerializer(serializers.ModelSerializer):
    patient_name = serializers.ReadOnlyField(source='patient.full_name')

    class Meta:
        model = PatientAlert
        fields = '__all__'

class ProgressNoteSerializer(serializers.ModelSerializer):
    patient_name = serializers.ReadOnlyField(source='patient.full_name')

    class Meta:
        model = ProgressNote
        fields = '__all__'
        read_only_fields = ('doctor',)

class LabCaseSerializer(serializers.ModelSerializer):
    patient_name = serializers.ReadOnlyField(source='patient.full_name')

    class Meta:
        model = LabCase
        fields = '__all__'
        read_only_fields = ('doctor',)

class PrescriptionSerializer(serializers.ModelSerializer):
    patient_name = serializers.ReadOnlyField(source='patient.full_name')

    class Meta:
        model = Prescription
        fields = '__all__'
        read_only_fields = ('doctor',)

class ReferralSerializer(serializers.ModelSerializer):
    patient_name = serializers.ReadOnlyField(source='patient.full_name')

    class Meta:
        model = Referral
        fields = '__all__'
        read_only_fields = ('doctor',)

class DoctorPerformanceSerializer(serializers.ModelSerializer):
    class Meta:
        model = DoctorPerformance
        fields = '__all__'

# Individual Doctor Dashboard View
class DoctorDashboardAPIView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        try:
            doctor = request.user.doctor
        except (AttributeError, Doctor.DoesNotExist):
            return Response({'error': 'No doctor profile associated with this account.'}, status=status.HTTP_403_FORBIDDEN)

        # Doctor Profile
        doc_data = DoctorSerializer(doctor).data

        # Assigned Patients & Clinical Records (Predictions, Reports, Medicines, X-rays)
        assigned_patients = Patient.objects.filter(attending_doctor=doctor)
        patients_list = []
        for p in assigned_patients:
            preds = Prediction.objects.filter(patient=p)
            reps = Report.objects.filter(patient=p)
            meds = Medicine.objects.filter(patient=p)
            alerts = PatientAlert.objects.filter(patient=p)
            notes = ProgressNote.objects.filter(patient=p, doctor=doctor)

            patients_list.append({
                'id': p.id,
                'patient_id': p.patient_id,
                'full_name': p.full_name,
                'age': p.age,
                'gender': p.gender,
                'phone_number': p.phone_number,
                'address': p.address,
                'predictions': PredictionSerializer(preds, many=True).data,
                'reports': ReportSerializer(reps, many=True).data,
                'medicines': MedicineSerializer(meds, many=True).data,
                'alerts': PatientAlertSerializer(alerts, many=True).data,
                'notes': ProgressNoteSerializer(notes, many=True).data,
            })

        # Schedules
        schedules = ClinicalSchedule.objects.filter(doctor=doctor).order_by('scheduled_time')
        # Lab Cases
        lab_cases = LabCase.objects.filter(doctor=doctor).order_by('-sent_date')
        # Prescriptions
        prescriptions = Prescription.objects.filter(doctor=doctor).order_by('-created_at')
        # Referrals
        referrals = Referral.objects.filter(doctor=doctor).order_by('-created_at')
        # Progress Notes
        progress_notes = ProgressNote.objects.filter(doctor=doctor).order_by('-created_at')
        # Performance
        try:
            performance_data = DoctorPerformanceSerializer(doctor.performance).data
        except Exception:
            performance_data = None

        return Response({
            'doctor': doc_data,
            'assigned_patients': patients_list,
            'schedules': ClinicalScheduleSerializer(schedules, many=True).data,
            'lab_cases': LabCaseSerializer(lab_cases, many=True).data,
            'prescriptions': PrescriptionSerializer(prescriptions, many=True).data,
            'referrals': ReferralSerializer(referrals, many=True).data,
            'progress_notes': ProgressNoteSerializer(progress_notes, many=True).data,
            'performance': performance_data,
        })

# Doctor-Scoped ViewSets (Strict Server-Side IDOR Authorization)
class DoctorScheduleViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = ClinicalScheduleSerializer

    def get_queryset(self):
        return ClinicalSchedule.objects.filter(doctor=self.request.user.doctor)

    def perform_create(self, serializer):
        serializer.save(doctor=self.request.user.doctor)

class DoctorProgressNoteViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = ProgressNoteSerializer

    def get_queryset(self):
        return ProgressNote.objects.filter(doctor=self.request.user.doctor)

    def perform_create(self, serializer):
        serializer.save(doctor=self.request.user.doctor)

class DoctorLabCaseViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = LabCaseSerializer

    def get_queryset(self):
        return LabCase.objects.filter(doctor=self.request.user.doctor)

    def perform_create(self, serializer):
        serializer.save(doctor=self.request.user.doctor)

class DoctorPrescriptionViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = PrescriptionSerializer

    def get_queryset(self):
        return Prescription.objects.filter(doctor=self.request.user.doctor)

    def perform_create(self, serializer):
        serializer.save(doctor=self.request.user.doctor)

class DoctorReferralViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = ReferralSerializer

    def get_queryset(self):
        return Referral.objects.filter(doctor=self.request.user.doctor)

    def perform_create(self, serializer):
        serializer.save(doctor=self.request.user.doctor)
