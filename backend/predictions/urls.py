from django.urls import path
from rest_framework.routers import DefaultRouter
from .views import PredictionViewSet, PredictAPIView

router = DefaultRouter()
router.register(r'', PredictionViewSet, basename='prediction')

urlpatterns = [
    path('predict/', PredictAPIView.as_view(), name='ai-predict'),
] + router.urls
