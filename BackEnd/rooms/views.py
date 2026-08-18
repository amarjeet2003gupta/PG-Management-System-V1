from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from django.shortcuts import get_object_or_404

from .models import Room
from .serializers import RoomSerializer

class RoomListAPIView(APIView):  # Creates an API view class for handling Room requests

    permission_classes = [IsAuthenticated]

    def get(self, request):  # Handles a GET request sent by the client

        rooms = Room.objects.all()  # Fetches all Room records from the database as Django/Python objects

        serializer = RoomSerializer(rooms, many=True)  # Converts the multiple Room objects into Python data suitable for JSON

        return Response(serializer.data)  # Takes the serialized Python data and sends it as an HTTP response to the client

 
    def post(self, request):  # Handles a POST request sent by the client

        if request.user.role != 'admin':
            return Response(
                {"error": "Only admin can create a room"},
                status=403
            )

        serializer = RoomSerializer(data=request.data)  # Creates a RoomSerializer object and gives it the data sent by the client

        if serializer.is_valid():  # Checks whether the client's data follows the Room model's rules

            serializer.save()  # Creates a new Room record in the database using the validated data

            return Response(serializer.data, status=201)  # Sends the newly created Room data back to the client with HTTP 201

        return Response(serializer.errors, status=400)  # Sends the validation errors back to the client with HTTP 400
    

class RoomDetailAPIView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request, room_id):

        # room = Room.objects.get(id=room_id)
        room = get_object_or_404(Room, id=room_id)

        serializer = RoomSerializer(room)

        return Response(serializer.data)

    def put(self, request, room_id):

        if request.user.role != 'admin':

            return Response(
                {"error": "Only admin can update a room"},
                status=403
            )

        # room = Room.objects.get(id=room_id)
        room = get_object_or_404(Room, id=room_id)

        serializer = RoomSerializer(room, data = request.data)

        if serializer.is_valid():

            serializer.save()

            return Response(serializer.data)

        return Response(serializer.errors, status=400)

    def delete(self, request, room_id):

        if request.user.role != 'admin':

            return Response(
                {"error": "Only admin can delete a room"},
                status=403
            )

        # room = Room.objects.get(id=room_id)
        room = get_object_or_404(Room, id=room_id)

        room.delete()

        return Response(status=204)

        