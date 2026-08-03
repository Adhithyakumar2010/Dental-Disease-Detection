from django.db import models
from patients.models import Patient

class Prediction(models.Model):
    patient = models.ForeignKey(Patient, on_delete=models.CASCADE, related_name="predictions")
    uploaded_image = models.ImageField(upload_to="uploads/")
    predicted_disease = models.CharField(max_length=100)
    confidence = models.FloatField()
    probability = models.FloatField()
    heatmap_image = models.ImageField(upload_to="heatmaps/", blank=True, null=True)
    prediction_date = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.predicted_disease
