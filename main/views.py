from rest_framework import generics, permissions
from rest_framework.response import Response
from rest_framework.decorators import api_view, permission_classes
from rest_framework.authtoken.models import Token
from django.contrib.auth.models import User
from .models import Destination, Booking
from .serializers import DestinationSerializer, BookingSerializer

# 1. EXPLORE PAGE: Open to anyone
class DestinationList(generics.ListAPIView):
    queryset = Destination.objects.all()
    serializer_class = DestinationSerializer
    permission_classes = [permissions.AllowAny]

# 2. BOOKING ACTION: Must be logged in
class CreateBooking(generics.CreateAPIView):
    serializer_class = BookingSerializer
    permission_classes = [permissions.IsAuthenticated]

    # This auto-assigns the logged-in user to the booking!
    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

# 3. MY BOOKINGS PAGE: Only show the logged-in user's trips
class BookingList(generics.ListAPIView):
    serializer_class = BookingSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        # This is the magic filter!
        return Booking.objects.filter(user=self.request.user)

# 4. SIGN UP ROUTE
@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def register_user(request):
    username = request.data.get('username')
    password = request.data.get('password')
    user = User.objects.create_user(username=username, password=password)
    token, created = Token.objects.get_or_create(user=user)
    return Response({'token': token.key})

# 5. CANCEL BOOKING: Delete a trip (Only if it belongs to the user!)
class CancelBooking(generics.DestroyAPIView):
    serializer_class = BookingSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        # SECURITY: This ensures a user can ONLY delete their own bookings
        return Booking.objects.filter(user=self.request.user)