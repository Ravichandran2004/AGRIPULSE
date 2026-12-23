from rest_framework import viewsets
from apps.variety.models import Crop, Variety, FieldVariety
from apps.variety.serializers import CropSerializer, VarietySerializer, FieldVarietySerializer


class CropViewSet(viewsets.ModelViewSet):
    queryset = Crop.objects.all()
    serializer_class = CropSerializer


class VarietyViewSet(viewsets.ModelViewSet):
    queryset = Variety.objects.select_related('crop').all()
    serializer_class = VarietySerializer


class FieldVarietyViewSet(viewsets.ModelViewSet):
    serializer_class = FieldVarietySerializer

    def get_queryset(self):
        qs = FieldVariety.objects.select_related(
            'field__grower', 'variety__crop'
        ).all()
        field_id = self.request.query_params.get('field')
        grower_id = self.request.query_params.get('grower')
        if field_id:
            qs = qs.filter(field_id=field_id)
        if grower_id:
            qs = qs.filter(field__grower_id=grower_id)
        return qs
