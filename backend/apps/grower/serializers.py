from rest_framework import serializers
from django.db.models import Count
from apps.grower.models import Country, Region, Location, Grower, GrowerContact, GrowerOnboarding


class CountrySerializer(serializers.ModelSerializer):
    grower_count = serializers.SerializerMethodField()
    region_count = serializers.SerializerMethodField()

    class Meta:
        model = Country
        fields = ['id', 'name', 'code', 'status', 'grower_count', 'region_count']

    def get_grower_count(self, obj):
        return Grower.objects.filter(location__region__country=obj).count()

    def get_region_count(self, obj):
        return obj.regions.count()


class RegionSerializer(serializers.ModelSerializer):
    country_detail = CountrySerializer(source='country', read_only=True)
    grower_count = serializers.SerializerMethodField()
    location_count = serializers.SerializerMethodField()

    class Meta:
        model = Region
        fields = ['id', 'name', 'code', 'status', 'country', 'country_detail', 'grower_count', 'location_count']

    def get_grower_count(self, obj):
        return Grower.objects.filter(location__region=obj).count()

    def get_location_count(self, obj):
        return obj.locations.count()


class LocationSerializer(serializers.ModelSerializer):
    region_detail = RegionSerializer(source='region', read_only=True)
    grower_count = serializers.SerializerMethodField()
    grower_names = serializers.SerializerMethodField()
    field_count = serializers.SerializerMethodField()
    assigned_field_names = serializers.SerializerMethodField()

    class Meta:
        model = Location
        fields = ['id', 'name', 'city', 'address_line_1', 'postal_code', 'status', 'region', 'region_detail', 'grower_count', 'grower_names', 'field_count', 'assigned_field_names']

    def get_grower_count(self, obj):
        return obj.growers.count()

    def get_grower_names(self, obj):
        return [g.name for g in obj.growers.all()]

    def get_field_count(self, obj):
        return obj.fields.count()

    def get_assigned_field_names(self, obj):
        return [f.name for f in obj.fields.all()]



class GrowerSerializer(serializers.ModelSerializer):
    location_detail = LocationSerializer(source='location', read_only=True)
    field_count = serializers.SerializerMethodField()
    asset_count = serializers.SerializerMethodField()

    class Meta:
        model = Grower
        fields = ['id', 'grower_code', 'name', 'location', 'location_detail',
                  'contact_person', 'email', 'phone', 'onboarding_date',
                  'status', 'notes', 'field_count', 'asset_count', 'created_at']

    def get_field_count(self, obj):
        return obj.fields.count() if hasattr(obj, 'fields') else 0

    def get_asset_count(self, obj):
        return obj.assets.count() if hasattr(obj, 'assets') else 0


class GrowerContactSerializer(serializers.ModelSerializer):
    class Meta:
        model = GrowerContact
        fields = '__all__'


class GrowerOnboardingSerializer(serializers.ModelSerializer):
    class Meta:
        model = GrowerOnboarding
        fields = '__all__'
