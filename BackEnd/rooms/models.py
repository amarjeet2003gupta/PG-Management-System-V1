from django.db import models

class Room(models.Model):
    room_number = models.CharField(max_length=10)
    floor = models.IntegerField()
    capacity = models.PositiveIntegerField()
    rent = models.DecimalField(max_digits=10, decimal_places=2)

    def __str__(self):
        return self.room_number