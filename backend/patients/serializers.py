from rest_framework import serializers
from .models import Patient, Doctor, Medicine

class DoctorSerializer(serializers.ModelSerializer):
    assigned_patients_count = serializers.SerializerMethodField()

    class Meta:
        model = Doctor
        fields = '__all__'

    def get_assigned_patients_count(self, obj):
        return obj.patients.count()

class MedicineSerializer(serializers.ModelSerializer):
    class Meta:
        model = Medicine
        fields = '__all__'

class PatientSerializer(serializers.ModelSerializer):
    attending_doctor_details = DoctorSerializer(source='attending_doctor', read_only=True)
    medicines = MedicineSerializer(many=True, read_only=True)

    class Meta:
        model = Patient
        fields = '__all__'
