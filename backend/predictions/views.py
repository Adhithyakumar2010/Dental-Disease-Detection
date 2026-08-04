from rest_framework import viewsets, status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.parsers import MultiPartParser, FormParser
from .models import Prediction
from .serializers import PredictionSerializer
from patients.models import Patient
from ai.predict import predict_image
from reports.models import Report
from reports.pdf_generator import generate_pdf_report

class PredictionViewSet(viewsets.ModelViewSet):
    queryset = Prediction.objects.all().order_by('-prediction_date')
    serializer_class = PredictionSerializer

class PredictAPIView(APIView):
    parser_classes = (MultiPartParser, FormParser)

    def post(self, request):
        image_file = request.FILES.get('image')
        patient_identifier = request.data.get('patient_id') or request.data.get('patient')

        if not image_file:
            return Response(
                {"error": "Missing image file. Please upload an image in the 'image' field."},
                status=status.HTTP_400_BAD_REQUEST
            )

        patient = None
        if patient_identifier:
            try:
                if str(patient_identifier).isdigit():
                    patient = Patient.objects.filter(id=int(patient_identifier)).first()
                if not patient:
                    patient = Patient.objects.filter(patient_id=str(patient_identifier)).first()
            except Exception:
                patient = None

            if not patient:
                return Response(
                    {"error": f"Patient with ID '{patient_identifier}' not found."},
                    status=status.HTTP_404_NOT_FOUND
                )
        else:
            # Fallback to first patient if no specific patient specified
            patient = Patient.objects.first()

        try:
            inference_result = predict_image(image_file)
        except ValueError as ve:
            return Response({"error": str(ve)}, status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            return Response({"error": f"AI prediction failed: {str(e)}"}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

        # Save Prediction model record in PostgreSQL
        prediction_record = None
        max_prob_val = round(inference_result["confidence"] / 100.0, 4)
        heatmap_url_path = inference_result.get("heatmap_image", "")

        if patient:
            # Store heatmap relative path in FileField
            heatmap_field_val = heatmap_url_path.replace('/media/', '', 1) if heatmap_url_path.startswith('/media/') else heatmap_url_path

            prediction_record = Prediction.objects.create(
                patient=patient,
                uploaded_image=image_file,
                predicted_disease=inference_result["predicted_disease"],
                confidence=inference_result["confidence"],
                probability=max_prob_val,
                heatmap_image=heatmap_field_val
            )

        # Automatic Professional PDF Report Generation
        report_record = None
        pdf_rel_path = ""
        if patient and prediction_record:
            try:
                pdf_rel_path = generate_pdf_report(
                    patient=patient,
                    prediction=prediction_record,
                    probabilities_dict=inference_result.get("probabilities", {})
                )
                report_record = Report.objects.create(
                    patient=patient,
                    prediction=prediction_record,
                    pdf_file=pdf_rel_path
                )
            except Exception as pe:
                print(f"Notice: PDF report generation failed ({pe})")

        full_heatmap_url = request.build_absolute_uri(heatmap_url_path) if heatmap_url_path else ""

        response_data = {
            "patient": patient.patient_id if patient else "N/A",
            "predicted_disease": inference_result["predicted_disease"],
            "confidence": inference_result["confidence"],
            "probability": inference_result["probabilities"],
            "heatmap_image": full_heatmap_url
        }

        if prediction_record:
            response_data["prediction_id"] = prediction_record.id
            if prediction_record.uploaded_image:
                response_data["uploaded_image"] = request.build_absolute_uri(prediction_record.uploaded_image.url)

        if report_record:
            response_data["report_id"] = report_record.id
            if report_record.pdf_file:
                response_data["pdf_url"] = request.build_absolute_uri(report_record.pdf_file.url)

        return Response(
            response_data,
            status=status.HTTP_201_CREATED if prediction_record else status.HTTP_200_OK
        )
