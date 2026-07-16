from rest_framework.permissions import BasePermission
from accounts.models import Role


class IsHRAdmin(BasePermission):
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.role == Role.HR_ADMIN)


class IsHRStaff(BasePermission):
    """HR Admin or Recruiter."""

    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.is_recruiter
        )


class IsAuthenticatedHR(BasePermission):
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated)


class IsInterviewer(BasePermission):
    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.role == Role.INTERVIEWER
        )
