from rest_framework import generics, serializers
from apps.accounts.permissions import IsMarketplaceAdmin
from .models import AuditLogEntry, MarketplacePolicySetting


class AuditLogSerializer(serializers.ModelSerializer):
    actor_email = serializers.EmailField(source="actor.email", read_only=True)

    class Meta:
        model = AuditLogEntry
        fields = ["id", "actor_email", "action", "target", "category", "reason", "timestamp"]


class PolicySettingSerializer(serializers.ModelSerializer):
    class Meta:
        model = MarketplacePolicySetting
        fields = "__all__"


class AuditLogListView(generics.ListAPIView):
    queryset = AuditLogEntry.objects.select_related("actor").all()
    serializer_class = AuditLogSerializer
    permission_classes = [IsMarketplaceAdmin]


class PolicySettingListView(generics.ListCreateAPIView):
    queryset = MarketplacePolicySetting.objects.all()
    serializer_class = PolicySettingSerializer
    permission_classes = [IsMarketplaceAdmin]
