from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from rest_framework.routers import DefaultRouter
from predictions.views import PredictAPIView

from patients.auth_views import NextDoctorIDView, DoctorSignupView, DoctorLoginView, DoctorLogoutView
from patients.doctor_dashboard_views import (
    DoctorDashboardAPIView, DoctorScheduleViewSet, DoctorProgressNoteViewSet,
    DoctorLabCaseViewSet, DoctorPrescriptionViewSet, DoctorReferralViewSet
)
from patients.views import DoctorViewSet, MedicineViewSet, PatientViewSet

router = DefaultRouter()
router.register(r'doctor/schedules', DoctorScheduleViewSet, basename='doctor-schedule')
router.register(r'doctor/notes', DoctorProgressNoteViewSet, basename='doctor-note')
router.register(r'doctor/lab-cases', DoctorLabCaseViewSet, basename='doctor-lab-case')
router.register(r'doctor/prescriptions', DoctorPrescriptionViewSet, basename='doctor-prescription')
router.register(r'doctor/referrals', DoctorReferralViewSet, basename='doctor-referral')

urlpatterns = [
    path('admin/', admin.site.urls),

    # Doctor Auth Routes
    path('api/doctor/next-id/', NextDoctorIDView.as_view(), name='doctor-next-id'),
    path('api/doctor/signup/', DoctorSignupView.as_view(), name='doctor-signup'),
    path('api/doctor/login/', DoctorLoginView.as_view(), name='doctor-login'),
    path('api/doctor/logout/', DoctorLogoutView.as_view(), name='doctor-logout'),

    # Doctor Dashboard & Scoped Endpoints
    path('api/doctor/dashboard/', DoctorDashboardAPIView.as_view(), name='doctor-dashboard'),
    path('api/', include(router.urls)),

    # Main Clinic Endpoints (UNCHANGED)
    path('api/doctors/', include('patients.doctor_urls')),
    path('api/medicines/', include('patients.medicine_urls')),
    path('api/patients/', include('patients.urls')),
    path('api/predict/', PredictAPIView.as_view(), name='direct-predict'),
    path('api/predictions/', include('predictions.urls')),
    path('api/reports/', include('reports.urls')),
    path('api/dashboard/', include('dashboard.urls')),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)