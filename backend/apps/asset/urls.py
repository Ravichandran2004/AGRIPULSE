from django.urls import path, include
from rest_framework.routers import DefaultRouter
from apps.asset.views import AssetTypeViewSet, AssetViewSet, AssetAssignmentViewSet

router = DefaultRouter()
router.register(r'asset-types', AssetTypeViewSet)
router.register(r'assets', AssetViewSet, basename='asset')
router.register(r'asset-assignments', AssetAssignmentViewSet)

urlpatterns = [path('', include(router.urls))]
