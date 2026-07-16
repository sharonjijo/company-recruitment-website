from django.urls import path
from dashboard import views

urlpatterns = [
    path("company/", views.company_settings, name="company-settings"),
    path("contact/", views.contact_public, name="contact-public"),
]
