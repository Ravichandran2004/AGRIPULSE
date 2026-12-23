from rest_framework import permissions

class IsAdmin(permissions.BasePermission):
    """
    Allows access only to users with the ADMIN role.
    """
    def has_permission(self, request, view):
        return (
            request.user and
            request.user.is_authenticated and
            request.user.role == 'ADMIN'
        )

class IsManagerOrAbove(permissions.BasePermission):
    """
    Allows access to users with ADMIN or MANAGER roles.
    """
    def has_permission(self, request, view):
        return (
            request.user and
            request.user.is_authenticated and
            request.user.role in ['ADMIN', 'MANAGER']
        )

class UserRolePermission(permissions.BasePermission):
    """
    Full RBAC permission enforcing:
    - Viewer (Viewer role): Read-only (GET, HEAD, OPTIONS).
    - Manager (Manager role): Create, Read, Update (GET, POST, PUT, PATCH).
    - Admin (Admin role): Full Access (including DELETE).
    """
    def has_permission(self, request, view):
        if not (request.user and request.user.is_authenticated):
            return False

        role = request.user.role

        # Admin gets full access
        if role == 'ADMIN':
            return True

        # Manager gets Create, Read, Update (No delete)
        if role == 'MANAGER':
            if request.method == 'DELETE':
                return False
            return True

        # Viewer gets Read-only
        if role == 'VIEWER':
            return request.method in permissions.SAFE_METHODS

        return False
