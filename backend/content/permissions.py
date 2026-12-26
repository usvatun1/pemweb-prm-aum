from rest_framework.permissions import BasePermission, SAFE_METHODS

class IsStaffUser(BasePermission):
    """Custom permission: hanya akun staf terautentikasi yang dapat mengelola konten."""
    message = "Akun staf diperlukan untuk mengelola konten."
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.is_staff)

class IsSuperUser(BasePermission):
    """Hanya superadmin yang boleh menambah atau mengubah akses akun admin lain."""
    message = "Hanya superadmin yang dapat mengubah akses akun."
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.is_staff and request.user.is_superuser)

class ReadOnlyOrStaff(BasePermission):
    def has_permission(self, request, view):
        return request.method in SAFE_METHODS or bool(request.user and request.user.is_staff)
