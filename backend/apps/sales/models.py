
from django.db import models
from django.conf import settings

class Product(models.Model):
    product_code = models.CharField(max_length=50, unique=True)
    name = models.CharField(max_length=150)
    crop = models.ForeignKey('variety.Crop', on_delete=models.PROTECT, related_name='products')
    variety = models.ForeignKey('variety.Variety', on_delete=models.SET_NULL, null=True, blank=True, related_name='products')
    quality_grade = models.CharField(max_length=50, null=True, blank=True)
    unit_id = models.CharField(max_length=20, default='KG')
    unit_price = models.DecimalField(max_digits=10, decimal_places=2)
    status = models.CharField(max_length=20, default='ACTIVE')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

class Customer(models.Model):
    customer_code = models.CharField(max_length=50, unique=True)
    name = models.CharField(max_length=150)
    customer_type = models.CharField(max_length=50)
    phone = models.CharField(max_length=50, null=True, blank=True)
    email = models.EmailField(null=True, blank=True)
    address = models.TextField(null=True, blank=True)
    city = models.CharField(max_length=100, null=True, blank=True)
    country = models.ForeignKey('grower.Country', on_delete=models.PROTECT, related_name='customers')
    region = models.ForeignKey('grower.Region', on_delete=models.PROTECT, null=True, blank=True, related_name='customers')
    status = models.CharField(max_length=20, default='ACTIVE')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

class SalesOrder(models.Model):
    order_number = models.CharField(max_length=50, unique=True)
    grower = models.ForeignKey('grower.Grower', on_delete=models.PROTECT, related_name='sales_orders')
    customer = models.ForeignKey(Customer, on_delete=models.PROTECT, related_name='sales_orders')
    sale_date = models.DateField()
    status = models.CharField(max_length=50, default='PENDING')
    subtotal = models.DecimalField(max_digits=12, decimal_places=2)
    tax = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    discount = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    total_amount = models.DecimalField(max_digits=12, decimal_places=2)
    payment_status = models.CharField(max_length=50, default='UNPAID')
    notes = models.TextField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    created_by = models.ForeignKey(settings.AUTH_USER_MODEL, null=True, on_delete=models.SET_NULL, related_name='+')
    updated_by = models.ForeignKey(settings.AUTH_USER_MODEL, null=True, on_delete=models.SET_NULL, related_name='+')

class SalesOrderItem(models.Model):
    sales_order = models.ForeignKey(SalesOrder, on_delete=models.CASCADE, related_name='items')
    product = models.ForeignKey(Product, on_delete=models.PROTECT, related_name='order_items')
    variety = models.ForeignKey('variety.Variety', on_delete=models.SET_NULL, null=True, blank=True, related_name='order_items')
    field = models.ForeignKey('field.Field', on_delete=models.SET_NULL, null=True, blank=True, related_name='order_items')
    quantity = models.DecimalField(max_digits=10, decimal_places=2)
    unit_id = models.CharField(max_length=20, default='KG')
    unit_price = models.DecimalField(max_digits=10, decimal_places=2)
    total_price = models.DecimalField(max_digits=12, decimal_places=2)

class Payment(models.Model):
    sales_order = models.ForeignKey(SalesOrder, on_delete=models.CASCADE, related_name='payments')
    payment_date = models.DateField()
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    payment_method = models.CharField(max_length=50)
    payment_status = models.CharField(max_length=50, default='COMPLETED')
    transaction_reference = models.CharField(max_length=100, null=True, blank=True)
    notes = models.TextField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
