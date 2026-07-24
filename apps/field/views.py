from rest_framework import viewsets, permissions, filters, status
from apps.field.models import Field
from apps.field.serializers import FieldSerializer
from apps.field.services import FieldService

class FieldViewSet(viewsets.ModelViewSet):
    """
    ViewSet managing CRUD operations for agricultural Field accounts.
    Uses custom Service Layer for all mutations.
    Supports search, ordering, and customized filter parameters.
    """
    serializer_class = FieldSerializer
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['name', 'grower__name']
    ordering_fields = ['name', 'year', 'area', 'created_at']
    ordering = ['-year', 'name']

    def get_queryset(self):
        queryset = Field.objects.filter(is_active=True)
        grower_id = self.request.query_params.get('grower')
        year = self.request.query_params.get('year')
        irrigation = self.request.query_params.get('irrigation')
        
        if grower_id:
            queryset = queryset.filter(grower_id=grower_id)
        if year:
            queryset = queryset.filter(year=year)
        if irrigation:
            is_irrigated = irrigation.lower() == 'true'
            queryset = queryset.filter(irrigation=is_irrigated)
            
        return queryset

    def perform_create(self, serializer):
        # Delegate DB serialization to Service layer
        serializer.instance = FieldService.create_field(
            validated_data=serializer.validated_data,
            user=self.request.user
        )

    def perform_update(self, serializer):
        # Delegate DB serialization to Service layer
        serializer.instance = FieldService.update_field(
            field=serializer.instance,
            validated_data=serializer.validated_data,
            user=self.request.user
        )
