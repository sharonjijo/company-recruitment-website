from django.urls import path
from externalsites import views

urlpatterns = [
    path("apply/<str:company_id>/", views.hosted_apply, name="hosted-apply"),
    path("embed/<str:company_id>/", views.hosted_embed, name="hosted-embed"),
    path("widget/<str:company_id>.js", views.widget_js, name="widget-js"),
]
