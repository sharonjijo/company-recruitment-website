from django.urls import path, include
from rest_framework.routers import DefaultRouter
from interviews import views

router = DefaultRouter()
router.register(r"", views.InterviewViewSet, basename="interview")

urlpatterns = [
    path("", include(router.urls)),
]
