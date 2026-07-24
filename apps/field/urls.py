from django.urls import path, include
from rest_framework.routers import DefaultRouter
from apps.field.views import FieldViewSet

router = DefaultRouter()
router.register('fields', FieldViewSet, basename='field')

urlpatterns = [
    path('', include(router.urls)),
]
