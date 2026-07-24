from rest_framework import serializers
from apps.field.models import Field
from apps.grower.serializers import GrowerSerializer

class FieldSerializer(serializers.ModelSerializer):
    """
    Serializer representing Field records with nested Grower details for GET requests.
    """
    grower_detail = GrowerSerializer(source='grower', read_only=True)

    class Meta:
        model = Field
        fields = (
            'id', 'grower', 'grower_detail', 'name', 
            'year', 'area', 'irrigation', 'gps', 'private',
            'is_active', 'created_at', 'updated_at', 'created_by', 'updated_by'
        )
        read_only_fields = ('id', 'created_at', 'updated_at', 'created_by', 'updated_by')
