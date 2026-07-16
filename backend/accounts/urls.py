from django.urls import path
from accounts import views

urlpatterns = [
    path("csrf/", views.get_csrf_token, name="csrf"),
    path("login/", views.login_view, name="login"),
    path("logout/", views.logout_view, name="logout"),
    path("me/", views.current_user, name="current-user"),
    path("register/", views.register_view, name="register"),
    path("change-password/", views.change_password, name="change-password"),
    path("users/", views.user_list, name="user-list"),
]
