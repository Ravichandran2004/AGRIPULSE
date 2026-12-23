from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db.models import Count
from apps.grower.models import Country, Region, Location, Grower, GrowerContact, GrowerOnboarding
from apps.grower.serializers import (CountrySerializer, RegionSerializer,
                                     LocationSerializer, GrowerSerializer,
                                     GrowerContactSerializer, GrowerOnboardingSerializer)


class CountryViewSet(viewsets.ModelViewSet):
    queryset = Country.objects.all()
    serializer_class = CountrySerializer

    @action(detail=True, methods=['get'])
    def growers(self, request, pk=None):
        country = self.get_object()
        growers = Grower.objects.filter(location__region__country=country).select_related('location__region__country')
        data = GrowerSerializer(growers, many=True).data
        return Response({'success': True, 'data': {'country': CountrySerializer(country).data, 'grower_count': len(data), 'growers': data}})


class RegionViewSet(viewsets.ModelViewSet):
    queryset = Region.objects.select_related('country').all()
    serializer_class = RegionSerializer


class LocationViewSet(viewsets.ModelViewSet):
    queryset = Location.objects.select_related('region__country').all()
    serializer_class = LocationSerializer


class GrowerViewSet(viewsets.ModelViewSet):
    serializer_class = GrowerSerializer

    def get_queryset(self):
        qs = Grower.objects.select_related('location__region__country').prefetch_related('fields', 'assets').all()
        country = self.request.query_params.get('country')
        region = self.request.query_params.get('region')
        if country:
            qs = qs.filter(location__region__country_id=country)
        if region:
            qs = qs.filter(location__region_id=region)
        return qs


class GrowerContactViewSet(viewsets.ModelViewSet):
    queryset = GrowerContact.objects.all()
    serializer_class = GrowerContactSerializer


class GrowerOnboardingViewSet(viewsets.ModelViewSet):
    queryset = GrowerOnboarding.objects.all()
    serializer_class = GrowerOnboardingSerializer
