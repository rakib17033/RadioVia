from django.urls import path

from .views import AnnotationView, ImageDeleteView, ImageListCreateView

urlpatterns = [
    path("", ImageListCreateView.as_view(), name="image-list-create"),
    path("<int:pk>/", ImageDeleteView.as_view(), name="image-delete"),
    path("<int:pk>/annotations/", AnnotationView.as_view(), name="image-annotations"),
]
