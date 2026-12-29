from rest_framework import serializers
from .models import Brand, Product, ProductVariant, VendorOffer


class BrandSerializer(serializers.ModelSerializer):
    class Meta:
        model = Brand
        fields = "__all__"


class ProductVariantSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductVariant
        fields = "__all__"


class ProductSerializer(serializers.ModelSerializer):
    variants = ProductVariantSerializer(many=True, read_only=True)
    brand_name = serializers.CharField(source="brand.name", read_only=True)

    class Meta:
        model = Product
        fields = [
            "id",
            "brand",
            "brand_name",
            "name",
            "category",
            "summary",
            "technical_spec",
            "standard_ref",
            "image_url",
            "registry_status",
            "is_custom_registry",
            "submitted_by",
            "variants",
            "created_at",
        ]


class VendorOfferSerializer(serializers.ModelSerializer):
    vendor_code = serializers.CharField(source="vendor.code", read_only=True)
    vendor_name = serializers.CharField(source="vendor.name", read_only=True)

    class Meta:
        model = VendorOffer
        fields = [
            "id",
            "vendor",
            "vendor_code",
            "vendor_name",
            "product",
            "variant",
            "available_qty",
            "reserved_qty",
            "returned_qty",
            "unit_of_measure",
            "indicative_unit_price_ngn",
            "stock_updated_at",
        ]
