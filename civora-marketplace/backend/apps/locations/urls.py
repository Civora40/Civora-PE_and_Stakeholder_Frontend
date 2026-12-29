from django.urls import path
from .views import (
    ClosestVendorsView,
    DeliveryAddressDetailView,
    DeliveryAddressListCreateView,
)

urlpatterns = [
    path("addresses/", DeliveryAddressListCreateView.as_view(), name="address-list-create"),
    path("addresses/<uuid:pk>/", DeliveryAddressDetailView.as_view(), name="address-detail"),
    path("closest-vendors/", ClosestVendorsView.as_view(), name="closest-vendors"),
]
