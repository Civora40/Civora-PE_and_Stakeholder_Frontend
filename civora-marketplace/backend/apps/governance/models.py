import uuid
from django.conf import settings
from django.db import models


class AuditLogEntry(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    actor = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="audit_logs",
    )
    action = models.CharField(max_length=120, db_index=True)
    target = models.CharField(max_length=200)
    category = models.CharField(max_length=40, db_index=True)
    reason = models.TextField(blank=True)
    timestamp = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-timestamp"]


class MarketplacePolicySetting(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    key = models.CharField(max_length=80, unique=True)
    label = models.CharField(max_length=160)
    value = models.CharField(max_length=160)
    allowed_values = models.CharField(max_length=255, blank=True)
    version = models.PositiveIntegerField(default=1)
    updated_by = models.CharField(max_length=160, default="Marketplace Admin")
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["key"]
