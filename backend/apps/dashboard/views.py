from django.db.models import Count, Sum
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from apps.grower.models import Grower, Country
from apps.field.models import Field
from apps.variety.models import Variety, FieldVariety
from apps.asset.models import Asset
from apps.harvest.models import Harvest, Yield
from apps.sales.models import SalesOrder


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def dashboard(request):
    total_growers = Grower.objects.count()
    total_fields = Field.objects.count()
    total_varieties = Variety.objects.count()
    total_assets = Asset.objects.count()
    total_area = Field.objects.aggregate(total=Sum('area_ha'))['total'] or 0
    total_yield = Harvest.objects.aggregate(total=Sum('total_yield_tonnes'))['total'] or 0
    total_sales = SalesOrder.objects.count()

    return Response({
        'success': True,
        'data': {
            'total_growers': total_growers,
            'total_fields': total_fields,
            'total_varieties': total_varieties,
            'total_assets': total_assets,
            'total_area': float(total_area),
            'total_yield_tonnes': float(total_yield),
            'total_sales': total_sales,
        }
    })
