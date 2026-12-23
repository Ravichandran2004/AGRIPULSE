from rest_framework import serializers
from apps.field.models import SoilType, IrrigationType, Field


class SoilTypeSerializer(serializers.ModelSerializer):
    class Meta:
        model = SoilType
        fields = ['id', 'name', 'code', 'description', 'status']


class IrrigationTypeSerializer(serializers.ModelSerializer):
    class Meta:
        model = IrrigationType
        fields = ['id', 'name', 'code', 'description', 'status']


class FieldSerializer(serializers.ModelSerializer):
    grower_name = serializers.CharField(source='grower.name', read_only=True)
    location_name = serializers.CharField(source='location.name', read_only=True)
    region_name = serializers.SerializerMethodField()
    country_name = serializers.SerializerMethodField()
    soil_type_name = serializers.CharField(source='soil_type.name', read_only=True)
    irrigation_type_name = serializers.CharField(source='irrigation_type.name', read_only=True)
    variety_count = serializers.SerializerMethodField()

    class Meta:
        model = Field
        fields = ['id', 'field_code', 'name', 'grower', 'grower_name',
                  'location', 'location_name', 'region_name', 'country_name',
                  'area_ha', 'crop_year', 'soil_type', 'soil_type_name',
                  'irrigation_type', 'irrigation_type_name',
                  'planting_date', 'expected_harvest_date', 'actual_harvest_date',
                  'latitude', 'longitude', 'is_private', 'status',
                  'variety_count', 'created_at']

    def get_region_name(self, obj):
        try:
            return obj.location.region.name
        except Exception:
            return None

    def get_country_name(self, obj):
        try:
            return obj.location.region.country.name
        except Exception:
            return None

    def get_variety_count(self, obj):
        return obj.field_varieties.count() if hasattr(obj, 'field_varieties') else 0
