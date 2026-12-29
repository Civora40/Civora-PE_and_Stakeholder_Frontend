import uuid
from django.db import models
from apps.accounts.models import VendorProfile


class Brand(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=160, unique=True)
    code = models.CharField(max_length=32, unique=True)
    country = models.CharField(max_length=80, default="Nigeria")
    verified_manufacturer = models.BooleanField(default=True)
    asset_approved = models.BooleanField(default=True)
    tagline = models.CharField(max_length=255, blank=True)
    description = models.TextField(blank=True)
    categories = models.JSONField(default=list, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return self.name


class Product(models.Model):
    class RegistryStatus(models.TextChoices):
        VERIFIED = "verified", "Verified"
        PENDING = "pending_moderation", "Pending Moderation"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    brand = models.ForeignKey(Brand, on_delete=models.CASCADE, related_name="products")
    name = models.CharField(max_length=200)
    category = models.CharField(max_length=80, db_index=True)
    summary = models.TextField(blank=True)
    technical_spec = models.TextField(blank=True)
    standard_ref = models.CharField(max_length=120, blank=True)
    image_url = models.URLField(blank=True)
    registry_status = models.CharField(
        max_length=32,
        choices=RegistryStatus.choices,
        default=RegistryStatus.VERIFIED,
        db_index=True,
    )
    is_custom_registry = models.BooleanField(default=False)
    submitted_by = models.CharField(max_length=160, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return self.name


class ProductVariant(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name="variants")
    label = models.CharField(max_length=120)
    unit_weight_kg = models.FloatField(null=True, blank=True)
    unit_of_measure = models.CharField(max_length=40, default="bag")
    sku_spec = models.CharField(max_length=80, db_index=True)
    is_custom = models.BooleanField(default=False)

    def __str__(self):
        return f"{self.product.name} — {self.label}"


class VendorOffer(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    vendor = models.ForeignKey(VendorProfile, on_delete=models.CASCADE, related_name="offers")
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name="offers")
    variant = models.ForeignKey(ProductVariant, on_delete=models.CASCADE, related_name="offers")
    available_qty = models.PositiveIntegerField(default=0)
    reserved_qty = models.PositiveIntegerField(default=0)
    returned_qty = models.PositiveIntegerField(default=0)
    unit_of_measure = models.CharField(max_length=40, default="bag")
    indicative_unit_price_ngn = models.DecimalField(
        max_digits=14, decimal_places=2, null=True, blank=True
    )
    stock_updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ("vendor", "variant")
        ordering = ["-stock_updated_at"]

    def __str__(self):
        return f"{self.vendor.code} | {self.variant.sku_spec} ({self.available_qty})"
