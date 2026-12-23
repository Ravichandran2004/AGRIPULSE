from rest_framework import viewsets
from apps.field.models import SoilType, IrrigationType, Field
from apps.field.serializers import SoilTypeSerializer, IrrigationTypeSerializer, FieldSerializer


class SoilTypeViewSet(viewsets.ModelViewSet):
    queryset = SoilType.objects.all()
    serializer_class = SoilTypeSerializer


class IrrigationTypeViewSet(viewsets.ModelViewSet):
    queryset = IrrigationType.objects.all()
    serializer_class = IrrigationTypeSerializer


class FieldViewSet(viewsets.ModelViewSet):
    serializer_class = FieldSerializer

    def get_queryset(self):
        qs = Field.objects.select_related(
            'grower', 'location__region__country',
            'soil_type', 'irrigation_type'
        ).prefetch_related('field_varieties').all()
        grower_id = self.request.query_params.get('grower')
        crop_year = self.request.query_params.get('crop_year')
        if grower_id:
            qs = qs.filter(grower_id=grower_id)
        if crop_year:
            qs = qs.filter(crop_year=crop_year)
        return qs
