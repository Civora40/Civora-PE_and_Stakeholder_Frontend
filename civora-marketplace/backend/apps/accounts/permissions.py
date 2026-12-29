from rest_framework.permissions import BasePermission
from .models import MarketplaceRole


class IsMarketplaceAdmin(BasePermission):
    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.role == MarketplaceRole.ADMIN
        )


class IsMarketplaceVendor(BasePermission):
    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.role == MarketplaceRole.VENDOR
        )


class IsMarketplaceBuyer(BasePermission):
    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.role == MarketplaceRole.BUYER
        )
