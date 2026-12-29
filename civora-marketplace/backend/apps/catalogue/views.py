from rest_framework import generics, permissions
from .models import Brand, Product, VendorOffer
from .serializers import BrandSerializer, ProductSerializer, VendorOfferSerializer


class BrandListView(generics.ListCreateAPIView):
    queryset = Brand.objects.all()
    serializer_class = BrandSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]
    search_fields = ["name", "code", "tagline"]


class ProductListView(generics.ListCreateAPIView):
    queryset = Product.objects.select_related("brand").prefetch_related("variants").all()
    serializer_class = ProductSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]
    filterset_fields = ["category", "brand", "registry_status"]
    search_fields = ["name", "summary", "technical_spec", "standard_ref"]


class VendorOfferListView(generics.ListCreateAPIView):
    queryset = VendorOffer.objects.select_related("vendor", "product", "variant").all()
    serializer_class = VendorOfferSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]
    filterset_fields = ["vendor", "product", "variant"]
