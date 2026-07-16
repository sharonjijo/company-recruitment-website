from django.urls import path
from dashboard import views

urlpatterns = [
    path("overview/", views.overview, name="dashboard-overview"),
    path("analytics/", views.analytics, name="dashboard-analytics"),
]
