from django.urls import path
from .views import BrandListView, ProductListView, VendorOfferListView

urlpatterns = [
    path("brands/", BrandListView.as_view(), name="brand-list"),
    path("products/", ProductListView.as_view(), name="product-list"),
    path("offers/", VendorOfferListView.as_view(), name="offer-list"),
]
