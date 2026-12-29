import secrets
from django.utils import timezone
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken
from .models import KYCApplication, MarketplaceUser
from .permissions import IsMarketplaceAdmin
from .serializers import (
    KYCApplicationSerializer,
    MarketplaceUserSerializer,
    RegisterSerializer,
)


class RegisterView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        refresh = RefreshToken.for_user(user)
        return Response(
            {
                "user": MarketplaceUserSerializer(user).data,
                "access": str(refresh.access_token),
                "refresh": str(refresh),
            },
            status=status.HTTP_201_CREATED,
        )


class MeView(generics.RetrieveUpdateAPIView):
    serializer_class = MarketplaceUserSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        return self.request.user


class KYCSubmitView(generics.ListCreateAPIView):
    serializer_class = KYCApplicationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.role == "mkt_admin":
            return KYCApplication.objects.select_related("user").all()
        return KYCApplication.objects.select_related("user").filter(user=user)

    def perform_create(self, serializer):
        ref = f"KYC-{timezone.now().year}-{secrets.randbelow(9000) + 1000}"
        application = serializer.save(
            user=self.request.user,
            role=self.request.user.role,
            reference=ref,
            status=MarketplaceUser.KYCStatus.SUBMITTED,
        )
        self.request.user.kyc_status = MarketplaceUser.KYCStatus.SUBMITTED
        self.request.user.organization_name = application.organization_name
        self.request.user.save(update_fields=["kyc_status", "organization_name", "updated_at"])


class KYCReviewView(APIView):
    permission_classes = [IsMarketplaceAdmin]

    def post(self, request, pk):
        try:
            application = KYCApplication.objects.select_related("user").get(pk=pk)
        except KYCApplication.DoesNotExist:
            return Response({"detail": "KYC application not found."}, status=status.HTTP_404_NOT_FOUND)

        decision = request.data.get("decision")
        reason = (request.data.get("reason") or "").strip()
        if decision not in ("verified", "rejected"):
            return Response(
                {"detail": "Decision must be 'verified' or 'rejected'."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        if decision == "rejected" and not reason:
            return Response(
                {"detail": "A written reason is required when rejecting a KYC application."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        application.status = decision
        application.review_reason = reason
        application.reviewed_by = request.user
        application.reviewed_at = timezone.now()
        application.save(update_fields=["status", "review_reason", "reviewed_by", "reviewed_at"])

        application.user.kyc_status = decision
        application.user.save(update_fields=["kyc_status", "updated_at"])

        return Response(KYCApplicationSerializer(application).data)
