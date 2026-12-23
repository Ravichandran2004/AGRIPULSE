from rest_framework import viewsets
from apps.harvest.models import CropCycle
from apps.harvest.serializers import CropCycleSerializer
class CropCycleViewSet(viewsets.ModelViewSet):
    queryset = CropCycle.objects.all()
    serializer_class = CropCycleSerializer

from apps.harvest.models import GrowthStage
from apps.harvest.serializers import GrowthStageSerializer
class GrowthStageViewSet(viewsets.ModelViewSet):
    queryset = GrowthStage.objects.all()
    serializer_class = GrowthStageSerializer

from apps.harvest.models import Harvest
from apps.harvest.serializers import HarvestSerializer
class HarvestViewSet(viewsets.ModelViewSet):
    queryset = Harvest.objects.all()
    serializer_class = HarvestSerializer

from apps.harvest.models import Yield
from apps.harvest.serializers import YieldSerializer
class YieldViewSet(viewsets.ModelViewSet):
    queryset = Yield.objects.all()
    serializer_class = YieldSerializer

