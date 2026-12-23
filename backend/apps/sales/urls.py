from django.urls import path, include
from rest_framework.routers import DefaultRouter
router = DefaultRouter()
from apps.sales.views import ProductViewSet
router.register(r"products", ProductViewSet)
from apps.sales.views import CustomerViewSet
router.register(r"customers", CustomerViewSet)
from apps.sales.views import SalesOrderViewSet
router.register(r"salesorders", SalesOrderViewSet)
from apps.sales.views import SalesOrderItemViewSet
router.register(r"salesorderitems", SalesOrderItemViewSet)
from apps.sales.views import PaymentViewSet
router.register(r"payments", PaymentViewSet)
urlpatterns = [path("", include(router.urls))]
