from django.urls import path
from .views import OrderListView, RFQListCreateView

urlpatterns = [
    path("rfqs/", RFQListCreateView.as_view(), name="rfq-list-create"),
    path("orders/", OrderListView.as_view(), name="order-list"),
]
