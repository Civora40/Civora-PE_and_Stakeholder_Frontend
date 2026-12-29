from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from apps.accounts.models import VendorProfile
from apps.accounts.serializers import VendorProfileSerializer
from .models import DeliveryAddress, calculate_straight_line_km
from .serializers import DeliveryAddressSerializer


class DeliveryAddressListCreateView(generics.ListCreateAPIView):
    serializer_class = DeliveryAddressSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return DeliveryAddress.objects.filter(user=self.request.user, archived=False)

    def perform_create(self, serializer):
        if serializer.validated_data.get("is_default"):
            DeliveryAddress.objects.filter(user=self.request.user, is_default=True).update(
                is_default=False
            )
        serializer.save(user=self.request.user)


class DeliveryAddressDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = DeliveryAddressSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return DeliveryAddress.objects.filter(user=self.request.user)

    def perform_destroy(self, instance):
        instance.archived = True
        instance.is_default = False
        instance.save(update_fields=["archived", "is_default", "updated_at"])


class ClosestVendorsView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        try:
            lat = float(request.query_params.get("lat", "6.4972"))
            lng = float(request.query_params.get("lng", "3.3566"))
            radius_km = float(request.query_params.get("radius_km", "25"))
        except ValueError:
            return Response(
                {"detail": "Invalid lat, lng, or radius_km query parameter."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        locality = (request.query_params.get("locality") or "").strip().lower()
        results = []
        for vendor in VendorProfile.objects.all():
            dist = calculate_straight_line_km(lat, lng, vendor.lat, vendor.lng)
            excluded = [x.lower() for x in (vendor.excluded_localities or [])]
            delivers_here = not (locality and locality in excluded)
            results.append(
                {
                    "vendor": VendorProfileSerializer(vendor).data,
                    "distance_km": dist,
                    "in_range": dist <= radius_km,
                    "delivers_here": delivers_here,
                }
            )
        results.sort(key=lambda item: item["distance_km"])
        return Response(
            {
                "origin": {"lat": lat, "lng": lng, "radius_km": radius_km},
                "count": len(results),
                "results": results,
            }
        )
