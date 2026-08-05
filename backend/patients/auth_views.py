from rest_framework import status, permissions
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.authtoken.models import Token
from django.contrib.auth.models import User
from django.contrib.auth import authenticate
from .models import Doctor
from .serializers import DoctorSerializer

class NextDoctorIDView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        next_id = Doctor.generate_next_doctor_id()
        return Response({'next_doctor_id': next_id})

class DoctorSignupView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        data = request.data
        email = data.get('email', '').strip().lower()
        password = data.get('password', '')
        confirm_password = data.get('confirm_password', '')
        full_name = data.get('full_name', '').strip()
        role = data.get('role', 'Chief Radiologist').strip()
        specialty = data.get('specialty', 'Maxillofacial Radiology').strip()
        phone_number = data.get('phone_number', '+1 (555) 234-5678').strip()
        department = data.get('department', 'Department of Dental Radiology').strip()
        clinic_facility_name = data.get('clinic_facility_name', 'Dental Healthcare AI Center').strip()

        if not email or not password or not full_name:
            return Response({'error': 'Email, password, and full name are required.'}, status=status.HTTP_400_BAD_REQUEST)

        if password != confirm_password:
            return Response({'error': 'Passwords do not match.'}, status=status.HTTP_400_BAD_REQUEST)

        if User.objects.filter(username=email).exists() or User.objects.filter(email=email).exists():
            return Response({'error': 'A doctor account with this email already exists.'}, status=status.HTTP_400_BAD_REQUEST)

        # Generate authoritative Doctor ID on the backend
        doctor_id = Doctor.generate_next_doctor_id()

        # Create Django User
        user = User.objects.create_user(
            username=email,
            email=email,
            password=password,
            first_name=full_name.split(' ')[0],
            last_name=' '.join(full_name.split(' ')[1:]) if ' ' in full_name else ''
        )

        # Create Doctor Profile
        doctor = Doctor.objects.create(
            user=user,
            doctor_id=doctor_id,
            full_name=full_name,
            role=role,
            specialty=specialty,
            email=email,
            phone_number=phone_number,
            department=department,
            clinic_facility_name=clinic_facility_name
        )

        # Generate Token
        token, _ = Token.objects.get_or_create(user=user)
        serializer = DoctorSerializer(doctor)

        return Response({
            'token': token.key,
            'doctor': serializer.data,
            'message': f'Doctor account created successfully with Doctor ID {doctor_id}.'
        }, status=status.HTTP_201_CREATED)

class DoctorLoginView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        data = request.data
        identifier = data.get('identifier', '').strip()  # Can be email or doctor_id
        password = data.get('password', '')

        if not identifier or not password:
            return Response({'error': 'Please provide Doctor ID/Email and password.'}, status=status.HTTP_400_BAD_REQUEST)

        # Find user by email or doctor_id
        user = None
        if '@' in identifier:
            try:
                user = User.objects.get(email__iexact=identifier)
            except User.DoesNotExist:
                pass
        else:
            try:
                doctor = Doctor.objects.get(doctor_id__iexact=identifier)
                user = doctor.user
            except Doctor.DoesNotExist:
                pass

        if user:
            authenticated_user = authenticate(username=user.username, password=password)
            if authenticated_user:
                token, _ = Token.objects.get_or_create(user=authenticated_user)
                try:
                    doctor = authenticated_user.doctor
                except Doctor.DoesNotExist:
                    # Auto link/create doctor if missing
                    doctor = Doctor.objects.create(
                        user=authenticated_user,
                        doctor_id=Doctor.generate_next_doctor_id(),
                        full_name=authenticated_user.get_full_name() or authenticated_user.username,
                        email=authenticated_user.email or f"{authenticated_user.username}@clinic.org"
                    )
                serializer = DoctorSerializer(doctor)
                return Response({
                    'token': token.key,
                    'doctor': serializer.data
                }, status=status.HTTP_200_OK)

        return Response({'error': 'Invalid Doctor ID/Email or password.'}, status=status.HTTP_401_UNAUTHORIZED)

class DoctorLogoutView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        try:
            request.user.auth_token.delete()
        except Exception:
            pass
        return Response({'message': 'Logged out successfully.'}, status=status.HTTP_200_OK)
