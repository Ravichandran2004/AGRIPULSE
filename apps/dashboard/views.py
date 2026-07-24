from rest_framework import status, permissions
from rest_framework.views import APIView
from django.db.models import Sum
from apps.grower.models import Grower
from apps.field.models import Field
from apps.variety.models import Variety
from apps.asset.models import Asset
from apps.common.responses import StandardResponse

class DashboardKPIView(APIView):
    """
    Dashboard API endpoint returning total counts and aggregate metrics for KPIs:
    - Total Growers
    - Total Fields
    - Total Assets
    - Total Varieties
    - Total Area (ha)
    """
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        total_growers = Grower.objects.filter(is_active=True).count()
        total_fields = Field.objects.filter(is_active=True).count()
        total_assets = Asset.objects.filter(is_active=True).count()
        total_varieties = Variety.objects.filter(is_active=True).count()
        total_area = Field.objects.filter(is_active=True).aggregate(total=Sum('area'))['total'] or 0.0

        data = {
            "total_growers": total_growers,
            "total_fields": total_fields,
            "total_assets": total_assets,
            "total_varieties": total_varieties,
            "total_area": float(total_area)
        }
        return StandardResponse(data=data, status_code=status.HTTP_200_OK)
