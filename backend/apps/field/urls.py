from django.urls import path, include
from rest_framework.routers import DefaultRouter
from apps.field.views import SoilTypeViewSet, IrrigationTypeViewSet, FieldViewSet

router = DefaultRouter()
router.register(r'soil-types', SoilTypeViewSet)
router.register(r'irrigation-types', IrrigationTypeViewSet)
router.register(r'fields', FieldViewSet, basename='field')

urlpatterns = [path('', include(router.urls))]
