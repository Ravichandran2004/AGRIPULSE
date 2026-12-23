from rest_framework import serializers
from apps.asset.models import AssetType, Asset, AssetAssignment


class AssetTypeSerializer(serializers.ModelSerializer):
    class Meta:
        model = AssetType
        fields = ['id', 'name', 'code', 'description', 'status']


class AssetSerializer(serializers.ModelSerializer):
    grower_name = serializers.CharField(source='grower.name', read_only=True)
    asset_type_name = serializers.CharField(source='asset_type.name', read_only=True)
    field_name = serializers.CharField(source='field.name', read_only=True)

    class Meta:
        model = Asset
        fields = ['id', 'asset_code', 'name', 'asset_type', 'asset_type_name',
                  'grower', 'grower_name', 'field', 'field_name',
                  'hardware_id', 'serial_number', 'deployment_date',
                  'status', 'last_seen_at', 'notes', 'created_at']


class AssetAssignmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = AssetAssignment
        fields = '__all__'
