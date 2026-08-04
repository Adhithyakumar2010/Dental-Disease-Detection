from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from .services import get_analytics_data

class DashboardAPIView(APIView):
    def get(self, request):
        try:
            analytics_data = get_analytics_data()
            return Response(analytics_data, status=status.HTTP_200_OK)
        except Exception as e:
            return Response(
                {"error": f"Failed to retrieve analytics data: {str(e)}"},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
