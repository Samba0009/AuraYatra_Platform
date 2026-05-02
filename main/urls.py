from django.urls import path
from rest_framework.authtoken.views import obtain_auth_token
from .views import DestinationList, CreateBooking, BookingList, register_user, CancelBooking

urlpatterns = [
    path('destinations/', DestinationList.as_view(), name='destination-list'),
    path('bookings/', CreateBooking.as_view(), name='create-booking'),
    path('bookings/<int:pk>/', CancelBooking.as_view(), name='cancel-booking'),
    path('my-bookings/', BookingList.as_view(), name='booking-list'),
    path('register/', register_user, name='register'),
    path('login/', obtain_auth_token, name='login'),
]