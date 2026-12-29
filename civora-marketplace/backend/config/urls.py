from datetime import datetime, timezone
from django.conf import settings
from django.contrib import admin
from django.http import JsonResponse
from django.urls import include, path
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView


def health_view(_request):
    return JsonResponse(
        {
            "status": "ok",
            "service": "civora-marketplace-backend",
            "partition": "marketplace-backend",
            "env": settings.MARKETPLACE_ENV,
            "timestamp": datetime.now(timezone.utc).isoformat(),
        }
    )


urlpatterns = [
    path("", health_view, name="root-health"),
    path("health", health_view, name="health"),
    path("api/health", health_view, name="api-health"),
    path("api/v1/health", health_view, name="api-v1-health"),
    path("api/v1/status", health_view, name="api-v1-status"),
    path("django-admin/", admin.site.urls),
    # OpenAPI Schema & Interactive Swagger Docs
    path("api/schema/", SpectacularAPIView.as_view(), name="schema"),
    path("api/docs/", SpectacularSwaggerView.as_view(url_name="schema"), name="swagger-ui"),
    # Domain API Modules
    path("api/v1/auth/", include("apps.accounts.urls")),
    path("api/v1/locations/", include("apps.locations.urls")),
    path("api/v1/catalogue/", include("apps.catalogue.urls")),
    path("api/v1/procurement/", include("apps.procurement.urls")),
    path("api/v1/governance/", include("apps.governance.urls")),
]
