from django.urls import path, include
from rest_framework.routers import DefaultRouter
from apps.uploads.views import (
    ExcelImportView,
    ImportHistoryViewSet,
    ExcelTemplateDownloadView,
    ExcelExportView
)

router = DefaultRouter()
router.register(r'uploads/history', ImportHistoryViewSet, basename='upload_history')

urlpatterns = [
    path('uploads/excel/', ExcelImportView.as_view(), name='upload_excel'),
    path('uploads/template/', ExcelTemplateDownloadView.as_view(), name='download_template'),
    path('uploads/export/', ExcelExportView.as_view(), name='export_excel'),
    path('', include(router.urls)),
]
