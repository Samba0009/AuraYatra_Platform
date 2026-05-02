from django.contrib import admin
from .models import Destination, Itinerary, Booking

admin.site.register(Destination)
admin.site.register(Itinerary)
admin.site.register(Booking)