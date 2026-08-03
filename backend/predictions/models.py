from django.db import models
from patients.models import Patient

class Prediction(models.Model):
    patient = models.ForeignKey(Patient, on_delete=models.CASCADE, related_name='predictions')
    uploaded_image = models.ImageField(upload_to='uploads/')
    predicted_disease = models.CharField(max_length=255, blank=True, null=True)
    confidence = models.FloatField(blank=True, null=True)
    probability = models.JSONField(blank=True, null=True)
    heatmap_image = models.ImageField(upload_to='heatmaps/', blank=True, null=True)
    prediction_date = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Prediction for {self.patient.patient_id} - {self.prediction_date}"
