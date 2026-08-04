from rest_framework import serializers
from .models import Report
from patients.serializers import PatientSerializer
from predictions.serializers import PredictionSerializer

class ReportSerializer(serializers.ModelSerializer):
    patient_details = PatientSerializer(source='patient', read_only=True)
    patient_name = serializers.ReadOnlyField(source='patient.full_name')
    prediction_details = PredictionSerializer(source='prediction', read_only=True)
    predicted_disease = serializers.ReadOnlyField(source='prediction.predicted_disease')
    confidence = serializers.ReadOnlyField(source='prediction.confidence')

    class Meta:
        model = Report
        fields = '__all__'
