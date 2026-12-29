from rest_framework import serializers
from .models import DeliveryAddress


class DeliveryAddressSerializer(serializers.ModelSerializer):
    class Meta:
        model = DeliveryAddress
        fields = [
            "id",
            "label",
            "project_name",
            "street",
            "locality",
            "state",
            "lat",
            "lng",
            "contact_name",
            "contact_phone",
            "is_default",
            "serviceable",
            "archived",
            "has_pin",
            "created_at",
        ]
        read_only_fields = ["id", "created_at"]
