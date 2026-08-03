from rest_framework import viewsets, status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.parsers import MultiPartParser, FormParser
from .models import Prediction
from .serializers import PredictionSerializer
from patients.models import Patient
from ai.predict import predict_dental_disease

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
                {"error": "No image file provided in field 'image'."},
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

        try:
            inference_result = predict_dental_disease(image_file)
        except ValueError as ve:
            return Response({"error": str(ve)}, status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            return Response({"error": f"Prediction failed: {str(e)}"}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

        # Save to database if patient found or fallback patient exists
        prediction_record = None
        target_patient = patient or Patient.objects.first()
        if target_patient:
            prediction_record = Prediction.objects.create(
                patient=target_patient,
                uploaded_image=image_file,
                predicted_disease=inference_result["predicted_disease"],
                confidence=inference_result["confidence"] / 100.0,
                probability=inference_result["probabilities"]
            )

        response_data = {
            "predicted_disease": inference_result["predicted_disease"],
            "confidence": inference_result["confidence"],
            "probabilities": inference_result["probabilities"],
        }
        if prediction_record:
            response_data["prediction_id"] = prediction_record.id

        return Response(
            response_data,
            status=status.HTTP_201_CREATED if prediction_record else status.HTTP_200_OK
        )
