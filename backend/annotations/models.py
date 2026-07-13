from django.conf import settings
from django.db import models


class Image(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="images"
    )
    file = models.ImageField(upload_to="images/%Y/%m/")
    uploaded_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-uploaded_at"]

    def __str__(self):
        return f"Image {self.id} by {self.user.email}"


class Annotation(models.Model):
    image = models.OneToOneField(Image, on_delete=models.CASCADE, related_name="annotation")
    polygons = models.JSONField(default=list, help_text="List of polygon point arrays")
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Annotation for Image {self.image_id}"
