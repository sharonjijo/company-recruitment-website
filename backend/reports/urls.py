from django.urls import path
from reports import views

urlpatterns = [
    path("summary/", views.report_summary, name="report-summary"),
    path("export/candidates/", views.export_candidates_csv, name="export-candidates"),
]
