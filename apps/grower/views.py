from rest_framework import viewsets, permissions, filters, status
from apps.grower.models import Country, Region, Grower
from apps.grower.serializers import CountrySerializer, RegionSerializer, GrowerSerializer
from apps.grower.services import GrowerService
from apps.common.responses import StandardResponse

class CountryViewSet(viewsets.ModelViewSet):
    """
    ViewSet for administrative operations on geographical Countries.
    """
    queryset = Country.objects.filter(is_active=True)
    serializer_class = CountrySerializer
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['name']
    ordering_fields = ['name']
    ordering = ['name']

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user, updated_by=self.request.user)

    def perform_update(self, serializer):
        serializer.save(updated_by=self.request.user)

class RegionViewSet(viewsets.ModelViewSet):
    """
    ViewSet for administrative operations on regional locations.
    """
    serializer_class = RegionSerializer
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['name', 'country__name']
    ordering_fields = ['name', 'country__name']
    ordering = ['name']

    def get_queryset(self):
        queryset = Region.objects.filter(is_active=True)
        country_id = self.request.query_params.get('country')
        if country_id:
            queryset = queryset.filter(country_id=country_id)
        return queryset

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user, updated_by=self.request.user)

    def perform_update(self, serializer):
        serializer.save(updated_by=self.request.user)

class GrowerViewSet(viewsets.ModelViewSet):
    """
    ViewSet managing CRUD operations for agricultural Grower accounts.
    Uses custom Service Layer for all modifications.
    Supports filtering by country/region, searching by name/email/phone, and ordering.
    """
    serializer_class = GrowerSerializer
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['name', 'email', 'phone']
    ordering_fields = ['name', 'created_at']
    ordering = ['name']

    def get_queryset(self):
        queryset = Grower.objects.filter(is_active=True)
        country_id = self.request.query_params.get('country')
        region_id = self.request.query_params.get('region')
        if country_id:
            queryset = queryset.filter(country_id=country_id)
        if region_id:
            queryset = queryset.filter(region_id=region_id)
        return queryset

    def perform_create(self, serializer):
        # Delegate database operations to Service Layer
        serializer.instance = GrowerService.create_grower(
            validated_data=serializer.validated_data,
            user=self.request.user
        )

    def perform_update(self, serializer):
        # Delegate database operations to Service Layer
        serializer.instance = GrowerService.update_grower(
            grower=serializer.instance,
            validated_data=serializer.validated_data,
            user=self.request.user
        )
