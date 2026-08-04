from django.db.models import Count, Avg
from django.db.models.functions import TruncDate
from patients.models import Patient
from predictions.models import Prediction
from reports.models import Report
from ai.labels import CLASS_NAMES

def get_analytics_data():
    """
    Aggregates PostgreSQL database statistics for patients, predictions,
    disease distribution, confidence scores, and PDF report history.
    """
    total_patients = Patient.objects.count()
    total_predictions = Prediction.objects.count()
    total_reports = Report.objects.count()
    total_diseases = len(CLASS_NAMES)

    # 1. Disease Distribution (Pie Chart)
    disease_counts_qs = (
        Prediction.objects.values('predicted_disease')
        .annotate(count=Count('id'))
        .order_by('-count')
    )
    disease_counts_dict = {item['predicted_disease']: item['count'] for item in disease_counts_qs}
    disease_distribution = [
        {"disease": cls_name, "count": disease_counts_dict.get(cls_name, 0)}
        for cls_name in CLASS_NAMES
    ]

    # 2. Prediction History (Line Chart)
    pred_history_qs = (
        Prediction.objects.annotate(date=TruncDate('prediction_date'))
        .values('date')
        .annotate(count=Count('id'))
        .order_by('date')
    )
    prediction_history = [
        {
            "date": item['date'].strftime('%Y-%m-%d') if item['date'] else "N/A",
            "count": item['count']
        }
        for item in pred_history_qs
    ]

    # 3. Confidence Distribution (Bar Chart)
    conf_qs = (
        Prediction.objects.values('predicted_disease')
        .annotate(avg_confidence=Avg('confidence'))
        .order_by('predicted_disease')
    )
    conf_dict = {
        item['predicted_disease']: round(float(item['avg_confidence']), 2) if item['avg_confidence'] is not None else 0.0
        for item in conf_qs
    }
    confidence_distribution = [
        {"disease": cls_name, "avg_confidence": conf_dict.get(cls_name, 0.0)}
        for cls_name in CLASS_NAMES
    ]

    # 4. Report History (Bar Chart)
    rep_history_qs = (
        Report.objects.annotate(date=TruncDate('generated_at'))
        .values('date')
        .annotate(count=Count('id'))
        .order_by('date')
    )
    report_history = [
        {
            "date": item['date'].strftime('%Y-%m-%d') if item['date'] else "N/A",
            "count": item['count']
        }
        for item in rep_history_qs
    ]

    return {
        "summary": {
            "patients": total_patients,
            "predictions": total_predictions,
            "reports": total_reports,
            "diseases": total_diseases
        },
        "disease_distribution": disease_distribution,
        "prediction_history": prediction_history,
        "confidence_distribution": confidence_distribution,
        "report_history": report_history
    }
