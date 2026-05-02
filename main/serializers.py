from rest_framework import serializers
from .models import Destination, Booking

class BookingSerializer(serializers.ModelSerializer):
    destination_name = serializers.ReadOnlyField(source='destination.name')

    class Meta:
        model = Booking
        # We are explicitly demanding user_name now!
        fields = ['id', 'user_name', 'destination_name', 'travel_date', 'number_of_people', 'total_cost', 'is_confirmed', 'user', 'destination']
        read_only_fields = ['user']

class DestinationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Destination
        fields = '__all__'