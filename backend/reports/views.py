from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status

class ReportAPIView(APIView):
    def get(self, request):
        return Response({
            "message": "Reports API placeholder",
            "status": "success",
            "data": []
        }, status=status.HTTP_200_OK)
