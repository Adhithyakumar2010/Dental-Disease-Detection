from rest_framework import serializers
from .models import Prediction
from patients.serializers import PatientSerializer

class PredictionSerializer(serializers.ModelSerializer):
    patient_details = PatientSerializer(source='patient', read_only=True)
    patient_name = serializers.ReadOnlyField(source='patient.full_name')

    class Meta:
        model = Prediction
        fields = '__all__'
