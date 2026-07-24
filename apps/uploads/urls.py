from django.urls import path
from apps.uploads.views import ExcelUploadView

urlpatterns = [
    path('uploads/growers/', ExcelUploadView.as_view(), name='grower_excel_upload'),
]
