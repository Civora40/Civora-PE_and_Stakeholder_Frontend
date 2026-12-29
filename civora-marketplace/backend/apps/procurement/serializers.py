from rest_framework import serializers
from .models import Order, RFQ, VendorQuote


class VendorQuoteSerializer(serializers.ModelSerializer):
    vendor_code = serializers.CharField(source="vendor.code", read_only=True)
    vendor_name = serializers.CharField(source="vendor.name", read_only=True)

    class Meta:
        model = VendorQuote
        fields = "__all__"


class RFQSerializer(serializers.ModelSerializer):
    quotes = VendorQuoteSerializer(many=True, read_only=True)

    class Meta:
        model = RFQ
        fields = "__all__"
        read_only_fields = ["id", "reference", "buyer", "created_at", "updated_at"]


class OrderSerializer(serializers.ModelSerializer):
    class Meta:
        model = Order
        fields = "__all__"
        read_only_fields = ["id", "reference", "buyer", "created_at", "updated_at"]
