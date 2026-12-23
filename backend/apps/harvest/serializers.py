from rest_framework import serializers
from apps.harvest.models import CropCycle
class CropCycleSerializer(serializers.ModelSerializer):
    class Meta:
        model = CropCycle
        fields = "__all__"
    def to_representation(self, instance):
        data = super().to_representation(instance)
        for field in self.Meta.model._meta.get_fields():
            if field.is_relation and field.many_to_one:
                rel_obj = getattr(instance, field.name)
                if rel_obj: data[f"{field.name}_detail"] = { "id": rel_obj.id, "name": getattr(rel_obj, "name", getattr(rel_obj, "product_code", str(rel_obj))) }
        return data

from apps.harvest.models import GrowthStage
class GrowthStageSerializer(serializers.ModelSerializer):
    class Meta:
        model = GrowthStage
        fields = "__all__"
    def to_representation(self, instance):
        data = super().to_representation(instance)
        for field in self.Meta.model._meta.get_fields():
            if field.is_relation and field.many_to_one:
                rel_obj = getattr(instance, field.name)
                if rel_obj: data[f"{field.name}_detail"] = { "id": rel_obj.id, "name": getattr(rel_obj, "name", getattr(rel_obj, "product_code", str(rel_obj))) }
        return data

from apps.harvest.models import Harvest
class HarvestSerializer(serializers.ModelSerializer):
    class Meta:
        model = Harvest
        fields = "__all__"
    def to_representation(self, instance):
        data = super().to_representation(instance)
        for field in self.Meta.model._meta.get_fields():
            if field.is_relation and field.many_to_one:
                rel_obj = getattr(instance, field.name)
                if rel_obj: data[f"{field.name}_detail"] = { "id": rel_obj.id, "name": getattr(rel_obj, "name", getattr(rel_obj, "product_code", str(rel_obj))) }
        return data

from apps.harvest.models import Yield
class YieldSerializer(serializers.ModelSerializer):
    class Meta:
        model = Yield
        fields = "__all__"
    def to_representation(self, instance):
        data = super().to_representation(instance)
        for field in self.Meta.model._meta.get_fields():
            if field.is_relation and field.many_to_one:
                rel_obj = getattr(instance, field.name)
                if rel_obj: data[f"{field.name}_detail"] = { "id": rel_obj.id, "name": getattr(rel_obj, "name", getattr(rel_obj, "product_code", str(rel_obj))) }
        return data

