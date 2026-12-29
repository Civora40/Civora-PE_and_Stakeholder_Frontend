import secrets
from django.utils import timezone
from rest_framework import generics, permissions
from .models import Order, RFQ
from .serializers import OrderSerializer, RFQSerializer


class RFQListCreateView(generics.ListCreateAPIView):
    serializer_class = RFQSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.role in ("mkt_admin", "mkt_vendor"):
            return RFQ.objects.prefetch_related("quotes").all()
        return RFQ.objects.prefetch_related("quotes").filter(buyer=user)

    def perform_create(self, serializer):
        ref = f"RFQ-{timezone.now().year}-{secrets.randbelow(9000) + 1000}"
        serializer.save(buyer=self.request.user, reference=ref)


class OrderListView(generics.ListAPIView):
    serializer_class = OrderSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.role == "mkt_admin":
            return Order.objects.all()
        if user.role == "mkt_vendor" and hasattr(user, "vendor_profile"):
            return Order.objects.filter(vendor=user.vendor_profile)
        return Order.objects.filter(buyer=user)
