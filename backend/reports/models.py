from django.db import models
from patients.models import Patient
from predictions.models import Prediction

class Report(models.Model):
    patient = models.ForeignKey(Patient, on_delete=models.CASCADE, related_name='reports')
    prediction = models.ForeignKey(Prediction, on_delete=models.CASCADE, related_name='reports')
    pdf_file = models.FileField(upload_to='reports/')
    generated_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Report for {self.patient.patient_id} - {self.generated_at}"
