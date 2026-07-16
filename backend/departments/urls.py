from django.urls import path, include
from rest_framework.routers import DefaultRouter
from departments import views

router = DefaultRouter()
router.register(r"", views.DepartmentViewSet, basename="department")

urlpatterns = [
    path("", include(router.urls)),
]
