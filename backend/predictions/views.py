from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status

class PredictionAPIView(APIView):
    def get(self, request):
        return Response({
            "message": "Predictions API placeholder",
            "status": "success",
            "data": []
        }, status=status.HTTP_200_OK)
