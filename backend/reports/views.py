import os
from django.http import FileResponse
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Report
from .serializers import ReportSerializer
from .utils import resolve_file_path

class ReportViewSet(viewsets.ModelViewSet):
    queryset = Report.objects.all().order_by('-generated_at')
    serializer_class = ReportSerializer

    @action(detail=True, methods=['get'], url_path='download')
    def download(self, request, pk=None):
        try:
            report = self.get_object()
        except Exception:
            return Response(
                {"error": f"Report with ID '{pk}' not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        pdf_path = resolve_file_path(report.pdf_file)
        if not pdf_path or not os.path.exists(pdf_path):
            return Response(
                {"error": f"PDF report file for report ID '{pk}' was not found on server."},
                status=status.HTTP_404_NOT_FOUND
            )

        filename = f"dental_report_{report.id}.pdf"
        response = FileResponse(open(pdf_path, 'rb'), content_type='application/pdf')
        response['Content-Disposition'] = f'attachment; filename="{filename}"'
        return response
