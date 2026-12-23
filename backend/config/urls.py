from django.contrib import admin
from django.urls import path, include
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView, SpectacularRedocView

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/v1/auth/', include('apps.authentication.urls')),
    path('api/v1/', include('apps.grower.urls')),
    path('api/v1/', include('apps.field.urls')),
    path('api/v1/', include('apps.variety.urls')),
    path('api/v1/', include('apps.asset.urls')),
    path('api/v1/', include('apps.harvest.urls')),
    path('api/v1/', include('apps.sales.urls')),
    path('api/v1/', include('apps.dashboard.urls')),
    path('api/v1/', include('apps.reports.urls')),
    path('api/v1/', include('apps.audit.urls')),
    path('api/v1/', include('apps.uploads.urls')),
]
