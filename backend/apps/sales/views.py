from rest_framework import viewsets
from apps.sales.models import Product
from apps.sales.serializers import ProductSerializer
class ProductViewSet(viewsets.ModelViewSet):
    queryset = Product.objects.all()
    serializer_class = ProductSerializer

from apps.sales.models import Customer
from apps.sales.serializers import CustomerSerializer
class CustomerViewSet(viewsets.ModelViewSet):
    queryset = Customer.objects.all()
    serializer_class = CustomerSerializer

from apps.sales.models import SalesOrder
from apps.sales.serializers import SalesOrderSerializer
class SalesOrderViewSet(viewsets.ModelViewSet):
    queryset = SalesOrder.objects.all()
    serializer_class = SalesOrderSerializer

from apps.sales.models import SalesOrderItem
from apps.sales.serializers import SalesOrderItemSerializer
class SalesOrderItemViewSet(viewsets.ModelViewSet):
    queryset = SalesOrderItem.objects.all()
    serializer_class = SalesOrderItemSerializer

from apps.sales.models import Payment
from apps.sales.serializers import PaymentSerializer
class PaymentViewSet(viewsets.ModelViewSet):
    queryset = Payment.objects.all()
    serializer_class = PaymentSerializer

