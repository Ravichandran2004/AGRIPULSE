from django.urls import path
from apps.reports import views

urlpatterns = [
    path('reports/kpi-summary/', views.kpi_summary, name='rpt-kpi-summary'),
    path('reports/growers-by-country/', views.growers_by_country, name='rpt-growers-by-country'),
    path('reports/growers-by-region/', views.growers_by_region, name='rpt-growers-by-region'),
    path('reports/fields-by-year/', views.fields_by_year, name='rpt-fields-by-year'),
    path('reports/variety-summary/', views.variety_summary, name='rpt-variety-summary'),
    path('reports/variety-distribution/', views.variety_summary, name='rpt-variety-distribution'),
    path('reports/harvest-yields/', views.harvest_yield_summary, name='rpt-harvest-yields'),
    path('reports/asset-utilization/', views.asset_utilization_summary, name='rpt-asset-utilization'),
    path('reports/assets-by-grower/', views.assets_by_grower, name='rpt-assets-by-grower'),
]
