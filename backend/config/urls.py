from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from predictions.views import PredictAPIView

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/patients/', include('patients.urls')),
    path('api/predict/', PredictAPIView.as_view(), name='direct-predict'),
    path('api/predictions/', include('predictions.urls')),
    path('api/reports/', include('reports.urls')),
    path('api/dashboard/', include('dashboard.urls')),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)