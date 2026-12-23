from rest_framework import viewsets
from apps.asset.models import AssetType, Asset, AssetAssignment
from apps.asset.serializers import AssetTypeSerializer, AssetSerializer, AssetAssignmentSerializer


class AssetTypeViewSet(viewsets.ModelViewSet):
    queryset = AssetType.objects.all()
    serializer_class = AssetTypeSerializer


class AssetViewSet(viewsets.ModelViewSet):
    serializer_class = AssetSerializer

    def get_queryset(self):
        qs = Asset.objects.select_related('grower', 'asset_type', 'field').all()
        grower_id = self.request.query_params.get('grower')
        if grower_id:
            qs = qs.filter(grower_id=grower_id)
        return qs


class AssetAssignmentViewSet(viewsets.ModelViewSet):
    queryset = AssetAssignment.objects.select_related('asset', 'grower', 'field').all()
    serializer_class = AssetAssignmentSerializer
