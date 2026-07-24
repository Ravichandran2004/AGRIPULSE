from django.urls import path
from apps.reports.views import (
    GrowersByCountryReportView,
    FieldsByYearReportView,
    AssetsByGrowerReportView,
    VarietySummaryReportView
)

urlpatterns = [
    path('reports/growers-by-country/', GrowersByCountryReportView.as_view(), name='report_growers_by_country'),
    path('reports/fields-by-year/', FieldsByYearReportView.as_view(), name='report_fields_by_year'),
    path('reports/assets-by-grower/', AssetsByGrowerReportView.as_view(), name='report_assets_by_grower'),
    path('reports/variety-summary/', VarietySummaryReportView.as_view(), name='report_variety_summary'),
]
