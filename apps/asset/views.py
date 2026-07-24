from rest_framework import viewsets, permissions, filters, status
from rest_framework.decorators import action
from apps.asset.models import Asset
from apps.asset.serializers import AssetSerializer
from apps.asset.services import AssetService
from apps.common.responses import StandardResponse

class AssetViewSet(viewsets.ModelViewSet):
    """
    ViewSet managing CRUD operations for machinery and handheld devices.
    Uses custom Service Layer for all mutations.
    Provides custom HTTP POST actions: 'activate' and 'deactivate'.
    """
    serializer_class = AssetSerializer
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['machine_name', 'machine_code', 'grower__name']
    ordering_fields = ['machine_name', 'machine_code', 'assignment_date', 'created_at']
    ordering = ['machine_name']

    def get_queryset(self):
        queryset = Asset.objects.filter(is_active=True)
        grower_id = self.request.query_params.get('grower')
        asset_type = self.request.query_params.get('asset_type')
        status_filter = self.request.query_params.get('status')
        
        if grower_id:
            queryset = queryset.filter(grower_id=grower_id)
        if asset_type:
            queryset = queryset.filter(asset_type=asset_type.upper())
        if status_filter:
            queryset = queryset.filter(status=status_filter.upper())
            
        return queryset

    def perform_create(self, serializer):
        # Delegate DB serialization to Service layer
        serializer.instance = AssetService.create_asset(
            validated_data=serializer.validated_data,
            user=self.request.user
        )

    def perform_update(self, serializer):
        # Delegate DB serialization to Service layer
        serializer.instance = AssetService.update_asset(
            asset=serializer.instance,
            validated_data=serializer.validated_data,
            user=self.request.user
        )

    @action(detail=True, methods=['post'], url_path='activate')
    def activate(self, request, pk=None):
        """
        Custom POST endpoint to mark an asset status as ACTIVE.
        """
        asset = self.get_object()
        AssetService.set_asset_status(asset, 'ACTIVE', request.user)
        return StandardResponse(data={"message": f"Asset {asset.machine_code} status set to ACTIVE."}, status_code=status.HTTP_200_OK)

    @action(detail=True, methods=['post'], url_path='deactivate')
    def deactivate(self, request, pk=None):
        """
        Custom POST endpoint to mark an asset status as INACTIVE.
        """
        asset = self.get_object()
        AssetService.set_asset_status(asset, 'INACTIVE', request.user)
        return StandardResponse(data={"message": f"Asset {asset.machine_code} status set to INACTIVE."}, status_code=status.HTTP_200_OK)
