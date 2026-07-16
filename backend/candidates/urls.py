from django.urls import path, include
from rest_framework.routers import DefaultRouter
from candidates import views

router = DefaultRouter()
router.register(r"", views.CandidateViewSet, basename="candidate")

urlpatterns = [
    path("apply/", views.apply_candidate, name="candidate-apply"),
    path("contacts/", views.candidate_contacts_public, name="candidate-contacts-public"),
    path("", include(router.urls)),
]
