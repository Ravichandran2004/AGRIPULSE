from rest_framework import serializers
from apps.variety.models import Variety
from apps.field.serializers import FieldSerializer

class VarietySerializer(serializers.ModelSerializer):
    """
    Serializer representing Potato Variety records.
    Provides detailed Field definitions in GET queries.
    """
    field_detail = FieldSerializer(source='field', read_only=True)

    class Meta:
        model = Variety
        fields = (
            'id', 'field', 'field_detail', 'potato_variety',
            'area', 'seed', 'ware', 'sets',
            'is_active', 'created_at', 'updated_at', 'created_by', 'updated_by'
        )
        read_only_fields = ('id', 'created_at', 'updated_at', 'created_by', 'updated_by')

    def validate(self, attrs):
        # Business logic: Variety area cannot exceed remaining field area
        # Check area during creation/update
        field = attrs.get('field')
        area = attrs.get('area')
        
        if field and area:
            # Calculate sum of other varieties on this field (exclude self if editing)
            instance_id = self.instance.id if self.instance else None
            existing_varieties = Variety.objects.filter(field=field, is_active=True)
            if instance_id:
                existing_varieties = existing_varieties.exclude(id=instance_id)
            
            allocated_area = sum(v.area for v in existing_varieties)
            total_field_area = field.area
            
            if allocated_area + area > total_field_area:
                raise serializers.ValidationError({
                    "area": f"Cannot allocate {area}ha. This field has only {total_field_area - allocated_area}ha remaining out of {total_field_area}ha."
                })
        return attrs
