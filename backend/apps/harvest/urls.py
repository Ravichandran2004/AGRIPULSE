from django.urls import path, include
from rest_framework.routers import DefaultRouter
router = DefaultRouter()
from apps.harvest.views import CropCycleViewSet
router.register(r"cropcycles", CropCycleViewSet)
from apps.harvest.views import GrowthStageViewSet
router.register(r"growthstages", GrowthStageViewSet)
from apps.harvest.views import HarvestViewSet
router.register(r"harvests", HarvestViewSet)
from apps.harvest.views import YieldViewSet
router.register(r"yields", YieldViewSet)
urlpatterns = [path("", include(router.urls))]
