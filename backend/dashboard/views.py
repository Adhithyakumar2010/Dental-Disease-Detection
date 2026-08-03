from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status

class DashboardAPIView(APIView):
    def get(self, request):
        return Response({
            "total_patients": 0,
            "total_predictions": 0,
            "total_reports": 0
        }, status=status.HTTP_200_OK)
