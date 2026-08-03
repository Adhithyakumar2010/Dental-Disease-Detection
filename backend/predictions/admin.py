from django.contrib import admin
from .models import Prediction

@admin.register(Prediction)
class PredictionAdmin(admin.ModelAdmin):
    list_display = ('id', 'patient', 'predicted_disease', 'confidence', 'prediction_date')
    search_fields = ('patient__patient_id', 'patient__full_name', 'predicted_disease')
