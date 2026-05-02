from django.db import models
from django.contrib.auth.models import User
# main/models.py
from django.db import models

class Destination(models.Model):
    name = models.CharField(max_length=100)
    city = models.CharField(max_length=100)
    country = models.CharField(max_length=100)
    description = models.TextField()
    price_per_day = models.DecimalField(max_digits=10, decimal_places=2)
    image_url = models.URLField(max_length=500, blank=True)
    def __str__(self):
        return self.name

class Booking(models.Model):
    # This is for the account
    user = models.ForeignKey('auth.User', on_delete=models.CASCADE) 
    # This is for the name typed in the form (The missing piece!)
    user_name = models.CharField(max_length=100) 
    
    destination = models.ForeignKey(Destination, on_delete=models.CASCADE)
    travel_date = models.DateField()
    total_cost = models.DecimalField(max_digits=10, decimal_places=2)
    # Adding this since I saw it in your Admin screenshot
    number_of_people = models.IntegerField(default=1) 
    is_confirmed = models.BooleanField(default=False)

    def __str__(self):
        return f"{self.user_name} to {self.destination.name}"

class Itinerary(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    title = models.CharField(max_length=200)
    start_date = models.DateField()
    end_date = models.DateField()
    destinations = models.ManyToManyField(Destination)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.title} - {self.user.username}"
