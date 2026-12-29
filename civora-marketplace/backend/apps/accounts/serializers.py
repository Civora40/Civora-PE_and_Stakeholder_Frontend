from rest_framework import serializers
from .models import KYCApplication, MarketplaceRole, MarketplaceUser, VendorProfile


class MarketplaceUserSerializer(serializers.ModelSerializer):
    vendor_code = serializers.SerializerMethodField()

    class Meta:
        model = MarketplaceUser
        fields = [
            "id",
            "email",
            "full_name",
            "phone",
            "role",
            "organization_name",
            "registration_address",
            "billing_address",
            "kyc_status",
            "vendor_code",
            "created_at",
        ]
        read_only_fields = ["id", "kyc_status", "created_at"]

    def get_vendor_code(self, obj):
        profile = getattr(obj, "vendor_profile", None)
        return profile.code if profile else None


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)

    class Meta:
        model = MarketplaceUser
        fields = [
            "email",
            "full_name",
            "phone",
            "role",
            "organization_name",
            "password",
        ]

    def validate_role(self, value):
        if value == MarketplaceRole.ADMIN:
            raise serializers.ValidationError("Admin accounts cannot self-register.")
        return value

    def create(self, validated_data):
        password = validated_data.pop("password")
        return MarketplaceUser.objects.create_user(password=password, **validated_data)


class VendorProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = VendorProfile
        fields = [
            "id",
            "code",
            "name",
            "logo_url",
            "locality",
            "state",
            "address",
            "lat",
            "lng",
            "verified",
            "serviceable_states",
            "excluded_localities",
            "contact_policy_note",
            "contact_phone",
            "services_offered",
            "created_at",
        ]
        read_only_fields = ["id", "code", "verified", "created_at"]


class KYCApplicationSerializer(serializers.ModelSerializer):
    user_email = serializers.EmailField(source="user.email", read_only=True)
    full_name = serializers.CharField(source="user.full_name", read_only=True)

    class Meta:
        model = KYCApplication
        fields = [
            "id",
            "reference",
            "user",
            "user_email",
            "full_name",
            "role",
            "organization_name",
            "locality",
            "state",
            "id_type",
            "professional_id",
            "cac_number",
            "tin_number",
            "uploaded_docs",
            "status",
            "review_reason",
            "submitted_at",
            "reviewed_at",
        ]
        read_only_fields = [
            "id",
            "reference",
            "user",
            "role",
            "status",
            "review_reason",
            "submitted_at",
            "reviewed_at",
        ]
