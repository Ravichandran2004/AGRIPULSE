from django.urls import path, include
from rest_framework.routers import DefaultRouter
from apps.grower.views import CountryViewSet, RegionViewSet, GrowerViewSet

router = DefaultRouter()
router.register('countries', CountryViewSet, basename='country')
router.register('regions', RegionViewSet, basename='region')
router.register('growers', GrowerViewSet, basename='grower')

urlpatterns = [
    path('', include(router.urls)),
]
