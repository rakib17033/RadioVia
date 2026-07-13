from rest_framework import status
from rest_framework.exceptions import NotFound
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Annotation, Image
from .serializers import AnnotationSerializer, ImageSerializer, ImageUploadSerializer


class ImageListCreateView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        images = Image.objects.filter(user=request.user)
        serializer = ImageSerializer(images, many=True, context={"request": request})
        return Response(serializer.data)

    def post(self, request):
        serializer = ImageUploadSerializer(data=request.data)
        if serializer.is_valid():
            image = serializer.save(user=request.user)
            # Create an empty annotation record immediately
            Annotation.objects.create(image=image, polygons=[])
            return Response(
                ImageSerializer(image, context={"request": request}).data,
                status=status.HTTP_201_CREATED,
            )
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class ImageDeleteView(APIView):
    permission_classes = [IsAuthenticated]

    def get_object(self, pk, user):
        try:
            return Image.objects.get(pk=pk, user=user)
        except Image.DoesNotExist:
            raise NotFound("Image not found.")

    def delete(self, request, pk):
        image = self.get_object(pk, request.user)
        # Remove the file from storage
        if image.file:
            image.file.delete(save=False)
        image.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class AnnotationView(APIView):
    permission_classes = [IsAuthenticated]

    def get_image(self, pk, user):
        try:
            return Image.objects.get(pk=pk, user=user)
        except Image.DoesNotExist:
            raise NotFound("Image not found.")

    def get(self, request, pk):
        image = self.get_image(pk, request.user)
        annotation, _ = Annotation.objects.get_or_create(image=image, defaults={"polygons": []})
        return Response(AnnotationSerializer(annotation).data)

    def put(self, request, pk):
        image = self.get_image(pk, request.user)
        annotation, _ = Annotation.objects.get_or_create(image=image, defaults={"polygons": []})
        serializer = AnnotationSerializer(annotation, data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
