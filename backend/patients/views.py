from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Patient, Doctor, Medicine
from .serializers import PatientSerializer, DoctorSerializer, MedicineSerializer

class DoctorViewSet(viewsets.ModelViewSet):
    queryset = Doctor.objects.all().order_by('id')
    serializer_class = DoctorSerializer

    @action(detail=False, methods=['get'])
    def me(self, request):
        doctor = Doctor.objects.first()
        if not doctor:
            doctor = Doctor.objects.create(
                doctor_id="DOC-101",
                full_name="Dr. Sarah Jenkins",
                role="Chief Radiologist",
                specialty="Maxillofacial Radiology",
                email="sarah.jenkins@clinic.org",
                phone_number="+1 (555) 234-5678",
                department="Department of Dental Radiology"
            )
        serializer = self.get_serializer(doctor)
        return Response(serializer.data)

class MedicineViewSet(viewsets.ModelViewSet):
    queryset = Medicine.objects.all().order_by('-created_at')
    serializer_class = MedicineSerializer

class PatientViewSet(viewsets.ModelViewSet):
    queryset = Patient.objects.all().order_by('-created_at')
    serializer_class = PatientSerializer

    @action(detail=True, methods=['post', 'patch'])
    def assign_doctor(self, request, pk=None):
        patient = self.get_object()
        doctor_id = request.data.get('doctor_id') or request.data.get('attending_doctor')
        if not doctor_id:
            return Response({'error': 'Doctor ID is required'}, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            doctor = Doctor.objects.get(pk=doctor_id)
        except Doctor.DoesNotExist:
            try:
                doctor = Doctor.objects.get(doctor_id=doctor_id)
            except Doctor.DoesNotExist:
                return Response({'error': 'Doctor not found'}, status=status.HTTP_404_NOT_FOUND)
        
        patient.attending_doctor = doctor
        patient.save()
        serializer = self.get_serializer(patient)
        return Response(serializer.data)
