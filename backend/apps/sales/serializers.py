from rest_framework import serializers
from apps.sales.models import Product
class ProductSerializer(serializers.ModelSerializer):
    class Meta:
        model = Product
        fields = "__all__"
    def to_representation(self, instance):
        data = super().to_representation(instance)
        for field in self.Meta.model._meta.get_fields():
            if field.is_relation and field.many_to_one:
                rel_obj = getattr(instance, field.name)
                if rel_obj: data[f"{field.name}_detail"] = { "id": rel_obj.id, "name": getattr(rel_obj, "name", getattr(rel_obj, "product_code", str(rel_obj))) }
        return data

from apps.sales.models import Customer
class CustomerSerializer(serializers.ModelSerializer):
    class Meta:
        model = Customer
        fields = "__all__"
    def to_representation(self, instance):
        data = super().to_representation(instance)
        for field in self.Meta.model._meta.get_fields():
            if field.is_relation and field.many_to_one:
                rel_obj = getattr(instance, field.name)
                if rel_obj: data[f"{field.name}_detail"] = { "id": rel_obj.id, "name": getattr(rel_obj, "name", getattr(rel_obj, "product_code", str(rel_obj))) }
        return data

from apps.sales.models import SalesOrder
class SalesOrderSerializer(serializers.ModelSerializer):
    class Meta:
        model = SalesOrder
        fields = "__all__"
    def to_representation(self, instance):
        data = super().to_representation(instance)
        for field in self.Meta.model._meta.get_fields():
            if field.is_relation and field.many_to_one:
                rel_obj = getattr(instance, field.name)
                if rel_obj: data[f"{field.name}_detail"] = { "id": rel_obj.id, "name": getattr(rel_obj, "name", getattr(rel_obj, "product_code", str(rel_obj))) }
        return data

from apps.sales.models import SalesOrderItem
class SalesOrderItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = SalesOrderItem
        fields = "__all__"
    def to_representation(self, instance):
        data = super().to_representation(instance)
        for field in self.Meta.model._meta.get_fields():
            if field.is_relation and field.many_to_one:
                rel_obj = getattr(instance, field.name)
                if rel_obj: data[f"{field.name}_detail"] = { "id": rel_obj.id, "name": getattr(rel_obj, "name", getattr(rel_obj, "product_code", str(rel_obj))) }
        return data

from apps.sales.models import Payment
class PaymentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Payment
        fields = "__all__"
    def to_representation(self, instance):
        data = super().to_representation(instance)
        for field in self.Meta.model._meta.get_fields():
            if field.is_relation and field.many_to_one:
                rel_obj = getattr(instance, field.name)
                if rel_obj: data[f"{field.name}_detail"] = { "id": rel_obj.id, "name": getattr(rel_obj, "name", getattr(rel_obj, "product_code", str(rel_obj))) }
        return data

