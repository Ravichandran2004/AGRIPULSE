from django.urls import path
from apps.dashboard.views import DashboardKPIView

urlpatterns = [
    path('dashboard/', DashboardKPIView.as_view(), name='dashboard_kpi'),
]
