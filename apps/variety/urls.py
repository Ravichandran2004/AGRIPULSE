from django.urls import path, include
from rest_framework.routers import DefaultRouter
from apps.variety.views import VarietyViewSet

router = DefaultRouter()
router.register('varieties', VarietyViewSet, basename='variety')

urlpatterns = [
    path('', include(router.urls)),
]
