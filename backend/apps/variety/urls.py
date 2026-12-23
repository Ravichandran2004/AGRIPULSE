from django.urls import path, include
from rest_framework.routers import DefaultRouter
from apps.variety.views import CropViewSet, VarietyViewSet, FieldVarietyViewSet

router = DefaultRouter()
router.register(r'crops', CropViewSet)
router.register(r'varieties', VarietyViewSet)
router.register(r'field-varieties', FieldVarietyViewSet, basename='fieldvariety')

urlpatterns = [path('', include(router.urls))]
