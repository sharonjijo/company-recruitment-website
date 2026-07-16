from django.urls import path, include
from rest_framework.routers import DefaultRouter
from jobs import views

router = DefaultRouter()
router.register(r"", views.JobViewSet, basename="job")

urlpatterns = [
    path("", include(router.urls)),
]
