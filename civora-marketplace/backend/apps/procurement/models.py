import uuid
from django.conf import settings
from django.db import models
from apps.accounts.models import VendorProfile
from apps.locations.models import DeliveryAddress


class RFQ(models.Model):
    class Status(models.TextChoices):
        DRAFT = "draft", "Draft"
        SUBMITTED = "submitted", "Submitted"
        ACKNOWLEDGED = "acknowledged", "Acknowledged"
        QUOTED = "quoted", "Quoted"
        ACCEPTED = "accepted", "Accepted"
        CANCELLED = "cancelled", "Cancelled"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    reference = models.CharField(max_length=40, unique=True, db_index=True)
    buyer = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="rfqs",
    )
    delivery_address = models.ForeignKey(
        DeliveryAddress,
        on_delete=models.PROTECT,
        related_name="rfqs",
    )
    status = models.CharField(
        max_length=24, choices=Status.choices, default=Status.DRAFT, db_index=True
    )
    version = models.PositiveIntegerField(default=1)
    line_items = models.JSONField(default=list)
    notes = models.TextField(blank=True)
    split_sourcing_opt_in = models.BooleanField(default=False)
    edit_locked = models.BooleanField(default=False)
    lock_reason = models.CharField(max_length=255, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.reference} ({self.status})"


class VendorQuote(models.Model):
    class Status(models.TextChoices):
        PENDING = "pending", "Pending"
        ACCEPTED = "accepted", "Accepted"
        REJECTED = "rejected", "Rejected"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    rfq = models.ForeignKey(RFQ, on_delete=models.CASCADE, related_name="quotes")
    vendor = models.ForeignKey(VendorProfile, on_delete=models.CASCADE, related_name="quotes")
    unit_price_ngn = models.DecimalField(max_digits=14, decimal_places=2)
    shipping_ngn = models.DecimalField(max_digits=14, decimal_places=2, default=0)
    total_ngn = models.DecimalField(max_digits=14, decimal_places=2)
    fulfilled_qty = models.PositiveIntegerField()
    lead_time_days = models.PositiveIntegerField(default=2)
    validity_hours = models.PositiveIntegerField(default=48)
    notes = models.TextField(blank=True)
    status = models.CharField(
        max_length=20, choices=Status.choices, default=Status.PENDING, db_index=True
    )
    submitted_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-submitted_at"]


class Order(models.Model):
    class Stage(models.TextChoices):
        CONFIRMED = "confirmed", "Confirmed"
        PREPARING = "preparing", "Preparing"
        DISPATCHED = "dispatched", "Dispatched"
        PARTIAL = "partial_delivery", "Partial Delivery"
        DELIVERED = "delivered", "Delivered"
        COMPLETED = "completed", "Completed"
        DELAYED = "delayed", "Delayed"
        DISPUTE = "dispute", "Dispute"
        RETURNED = "returned", "Returned"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    reference = models.CharField(max_length=40, unique=True, db_index=True)
    rfq = models.ForeignKey(RFQ, on_delete=models.PROTECT, related_name="orders")
    quote = models.OneToOneField(VendorQuote, on_delete=models.PROTECT, related_name="order")
    buyer = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="orders",
    )
    vendor = models.ForeignKey(VendorProfile, on_delete=models.PROTECT, related_name="orders")
    stage = models.CharField(
        max_length=24, choices=Stage.choices, default=Stage.CONFIRMED, db_index=True
    )
    confirmed_total_ngn = models.DecimalField(max_digits=14, decimal_places=2)
    shipping_ngn = models.DecimalField(max_digits=14, decimal_places=2, default=0)
    expected_delivery_date = models.DateTimeField(null=True, blank=True)
    actual_delivery_date = models.DateTimeField(null=True, blank=True)
    timeline = models.JSONField(default=list, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.reference} ({self.stage})"
