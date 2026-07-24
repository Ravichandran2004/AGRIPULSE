from rest_framework import viewsets, permissions, filters, status
from apps.variety.models import Variety
from apps.variety.serializers import VarietySerializer
from apps.variety.services import VarietyService

class VarietyViewSet(viewsets.ModelViewSet):
    """
    ViewSet managing CRUD operations for Potato Variety records.
    Uses custom Service Layer for all mutations.
    Supports filtering by field and grower, searching, and ordering.
    """
    serializer_class = VarietySerializer
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['potato_variety', 'field__name']
    ordering_fields = ['potato_variety', 'area', 'created_at']
    ordering = ['potato_variety']

    def get_queryset(self):
        queryset = Variety.objects.filter(is_active=True)
        field_id = self.request.query_params.get('field')
        grower_id = self.request.query_params.get('grower')
        
        if field_id:
            queryset = queryset.filter(field_id=field_id)
        if grower_id:
            queryset = queryset.filter(field__grower_id=grower_id)
            
        return queryset

    def perform_create(self, serializer):
        # Delegate DB operations to Service layer
        serializer.instance = VarietyService.create_variety(
            validated_data=serializer.validated_data,
            user=self.request.user
        )

    def perform_update(self, serializer):
        # Delegate DB operations to Service layer
        serializer.instance = VarietyService.update_variety(
            variety=serializer.instance,
            validated_data=serializer.validated_data,
            user=self.request.user
        )
