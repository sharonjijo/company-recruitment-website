from django.urls import path, include
from rest_framework.routers import DefaultRouter
from integrations import views

router = DefaultRouter()
router.register(r"config", views.RMSConfigViewSet, basename="rms-config")
router.register(r"logs", views.SyncLogViewSet, basename="sync-log")

urlpatterns = [
    path("", include(router.urls)),
]
