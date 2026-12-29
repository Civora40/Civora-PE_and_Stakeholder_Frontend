from django.urls import path
from .views import AuditLogListView, PolicySettingListView

urlpatterns = [
    path("audit-logs/", AuditLogListView.as_view(), name="audit-log-list"),
    path("policies/", PolicySettingListView.as_view(), name="policy-list"),
]
