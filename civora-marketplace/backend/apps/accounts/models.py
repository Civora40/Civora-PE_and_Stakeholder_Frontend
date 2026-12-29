import uuid
from django.contrib.auth.models import AbstractBaseUser, BaseUserManager, PermissionsMixin
from django.db import models


class MarketplaceRole(models.TextChoices):
    BUYER = "mkt_buyer", "Marketplace Buyer"
    VENDOR = "mkt_vendor", "Marketplace Vendor"
    ADMIN = "mkt_admin", "Marketplace Admin"


class MarketplaceUserManager(BaseUserManager):
    def create_user(self, email, password=None, role=MarketplaceRole.BUYER, **extra_fields):
        if not email:
            raise ValueError("Email address is required.")
        email = self.normalize_email(email)
        user = self.model(email=email, role=role, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault("is_staff", True)
        extra_fields.setdefault("is_superuser", True)
        extra_fields.setdefault("kyc_status", "verified")
        return self.create_user(email=email, password=password, role=MarketplaceRole.ADMIN, **extra_fields)


class MarketplaceUser(AbstractBaseUser, PermissionsMixin):
    class KYCStatus(models.TextChoices):
        NOT_STARTED = "not_started", "Not Started"
        SUBMITTED = "submitted_pending_review", "Submitted (Pending Review)"
        VERIFIED = "verified", "Verified"
        REJECTED = "rejected", "Rejected"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    email = models.EmailField(unique=True, db_index=True)
    full_name = models.CharField(max_length=160)
    phone = models.CharField(max_length=40, blank=True)
    role = models.CharField(
        max_length=20,
        choices=MarketplaceRole.choices,
        default=MarketplaceRole.BUYER,
        db_index=True,
    )
    organization_name = models.CharField(max_length=200, blank=True)
    registration_address = models.TextField(blank=True)
    billing_address = models.TextField(blank=True)
    kyc_status = models.CharField(
        max_length=32,
        choices=KYCStatus.choices,
        default=KYCStatus.NOT_STARTED,
        db_index=True,
    )
    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    objects = MarketplaceUserManager()

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = ["full_name"]

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.email} ({self.role})"


class VendorProfile(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.OneToOneField(
        MarketplaceUser,
        on_delete=models.CASCADE,
        related_name="vendor_profile",
    )
    code = models.CharField(max_length=32, unique=True, db_index=True)
    name = models.CharField(max_length=200)
    logo_url = models.URLField(blank=True)
    locality = models.CharField(max_length=120, db_index=True)
    state = models.CharField(max_length=80, db_index=True)
    address = models.TextField()
    lat = models.FloatField(default=6.4972)
    lng = models.FloatField(default=3.3566)
    verified = models.BooleanField(default=False, db_index=True)
    serviceable_states = models.JSONField(default=list, blank=True)
    excluded_localities = models.JSONField(default=list, blank=True)
    contact_policy_note = models.CharField(
        max_length=255,
        default="Direct contact details unlock upon confirmed quotation.",
    )
    contact_phone = models.CharField(max_length=40, blank=True)
    services_offered = models.JSONField(default=list, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return f"{self.code} — {self.name}"


class KYCApplication(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    reference = models.CharField(max_length=40, unique=True, db_index=True)
    user = models.ForeignKey(
        MarketplaceUser,
        on_delete=models.CASCADE,
        related_name="kyc_applications",
    )
    role = models.CharField(max_length=20, choices=MarketplaceRole.choices)
    organization_name = models.CharField(max_length=200)
    locality = models.CharField(max_length=120)
    state = models.CharField(max_length=80)
    id_type = models.CharField(max_length=80, default="NIN Slip")
    professional_id = models.CharField(max_length=80, blank=True)
    cac_number = models.CharField(max_length=80, blank=True)
    tin_number = models.CharField(max_length=80, blank=True)
    uploaded_docs = models.JSONField(default=list, blank=True)
    status = models.CharField(
        max_length=32,
        choices=MarketplaceUser.KYCStatus.choices,
        default=MarketplaceUser.KYCStatus.SUBMITTED,
        db_index=True,
    )
    review_reason = models.TextField(blank=True)
    reviewed_by = models.ForeignKey(
        MarketplaceUser,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="reviewed_kyc_applications",
    )
    submitted_at = models.DateTimeField(auto_now_add=True)
    reviewed_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["-submitted_at"]

    def __str__(self):
        return f"{self.reference} ({self.status})"
