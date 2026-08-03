from django.contrib import admin
from .models import Report

@admin.register(Report)
class ReportAdmin(admin.ModelAdmin):
    list_display = ('id', 'patient', 'prediction', 'generated_at')
    search_fields = ('patient__patient_id', 'patient__full_name')
