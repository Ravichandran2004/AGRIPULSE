from django.urls import path, include
from rest_framework.routers import DefaultRouter
from apps.grower.views import (CountryViewSet, RegionViewSet, LocationViewSet,
                                GrowerViewSet, GrowerContactViewSet, GrowerOnboardingViewSet)

router = DefaultRouter()
router.register(r'countries', CountryViewSet)
router.register(r'regions', RegionViewSet)
router.register(r'locations', LocationViewSet)
router.register(r'growers', GrowerViewSet, basename='grower')
router.register(r'grower-contacts', GrowerContactViewSet)
router.register(r'grower-onboardings', GrowerOnboardingViewSet)

urlpatterns = [path('', include(router.urls))]
