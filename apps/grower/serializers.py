from rest_framework import serializers
from apps.grower.models import Country, Region, Grower

class CountrySerializer(serializers.ModelSerializer):
    class Meta:
        model = Country
        fields = ('id', 'name', 'is_active', 'created_at', 'updated_at', 'created_by', 'updated_by')
        read_only_fields = ('id', 'created_at', 'updated_at', 'created_by', 'updated_by')

class RegionSerializer(serializers.ModelSerializer):
    country_name = serializers.ReadOnlyField(source='country.name')

    class Meta:
        model = Region
        fields = ('id', 'name', 'country', 'country_name', 'is_active', 'created_at', 'updated_at', 'created_by', 'updated_by')
        read_only_fields = ('id', 'created_at', 'updated_at', 'created_by', 'updated_by')

class GrowerSerializer(serializers.ModelSerializer):
    country_detail = CountrySerializer(source='country', read_only=True)
    region_detail = RegionSerializer(source='region', read_only=True)

    class Meta:
        model = Grower
        fields = (
            'id', 'name', 'country', 'country_detail', 
            'region', 'region_detail', 'email', 'phone', 
            'is_active', 'created_at', 'updated_at', 'created_by', 'updated_by'
        )
        read_only_fields = ('id', 'created_at', 'updated_at', 'created_by', 'updated_by')
        
    def validate(self, attrs):
        # Business validation: Region must belong to Country
        country = attrs.get('country')
        region = attrs.get('region')
        
        if country and region and region.country != country:
            raise serializers.ValidationError({"region": "The selected region must belong to the selected country."})
        return attrs
