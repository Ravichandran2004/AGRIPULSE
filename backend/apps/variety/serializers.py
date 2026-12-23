from rest_framework import serializers
from apps.variety.models import Crop, Variety, FieldVariety


class CropSerializer(serializers.ModelSerializer):
    class Meta:
        model = Crop
        fields = ['id', 'name', 'code', 'status']


class VarietySerializer(serializers.ModelSerializer):
    crop_detail = CropSerializer(source='crop', read_only=True)

    class Meta:
        model = Variety
        fields = ['id', 'name', 'code', 'description', 'maturity_days',
                  'expected_yield_per_ha', 'status', 'crop', 'crop_detail', 'created_at']


class FieldVarietySerializer(serializers.ModelSerializer):
    variety_name = serializers.CharField(source='variety.name', read_only=True)
    field_name = serializers.CharField(source='field.name', read_only=True)
    grower_name = serializers.SerializerMethodField()

    class Meta:
        model = FieldVariety
        fields = ['id', 'field', 'field_name', 'variety', 'variety_name',
                  'grower_name', 'planted_area_ha', 'seed_percentage',
                  'ware_percentage', 'sets', 'planting_date',
                  'expected_harvest_date', 'status', 'created_at']

    def get_grower_name(self, obj):
        try:
            return obj.field.grower.name
        except Exception:
            return None
