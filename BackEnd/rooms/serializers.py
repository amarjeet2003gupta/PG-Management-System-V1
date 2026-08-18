from rest_framework import serializers
from .models import Room
# from rooms.models import Room - we can write like this also 

class RoomSerializer(serializers.ModelSerializer):
    class Meta:
        model = Room
        fields = "__all__"