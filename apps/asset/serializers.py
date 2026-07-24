from rest_framework import serializers
from apps.asset.models import Asset
from apps.grower.serializers import GrowerSerializer

class AssetSerializer(serializers.ModelSerializer):
    """
    Serializer representing Asset records.
    Provides detailed Grower definitions in GET queries.
    """
    grower_detail = GrowerSerializer(source='grower', read_only=True)

    class Meta:
        model = Asset
        fields = (
            'id', 'grower', 'grower_detail', 'machine_name',
            'machine_code', 'asset_type', 'status', 'assignment_date',
            'is_active', 'created_at', 'updated_at', 'created_by', 'updated_by'
        )
        read_only_fields = ('id', 'created_at', 'updated_at', 'created_by', 'updated_by')
