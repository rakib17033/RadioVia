from rest_framework import serializers

from .models import Annotation, Image


class AnnotationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Annotation
        fields = ("id", "polygons", "updated_at")
        read_only_fields = ("id", "updated_at")


class ImageSerializer(serializers.ModelSerializer):
    annotation = AnnotationSerializer(read_only=True)
    file_url = serializers.SerializerMethodField()

    class Meta:
        model = Image
        fields = ("id", "file", "file_url", "uploaded_at", "annotation")
        read_only_fields = ("id", "uploaded_at")
        extra_kwargs = {"file": {"write_only": True}}

    def get_file_url(self, obj):
        request = self.context.get("request")
        if request and obj.file:
            return request.build_absolute_uri(obj.file.url)
        return obj.file.url if obj.file else None


class ImageUploadSerializer(serializers.ModelSerializer):
    class Meta:
        model = Image
        fields = ("id", "file", "uploaded_at")
        read_only_fields = ("id", "uploaded_at")
