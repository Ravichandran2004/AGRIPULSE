from rest_framework import status, permissions
from rest_framework.views import APIView
from django.db.models import Count, Sum, Q
from apps.grower.models import Country, Grower
from apps.field.models import Field
from apps.variety.models import Variety
from apps.common.responses import StandardResponse

class GrowersByCountryReportView(APIView):
    """
    Report endpoint returning count of active growers grouped by Country.
    Uses SQL JOIN and GROUP BY internally.
    """
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        report = Country.objects.filter(is_active=True).annotate(
            grower_count=Count('growers', filter=Q(growers__is_active=True))
        ).values('id', 'name', 'grower_count')
        return StandardResponse(data=list(report), status_code=status.HTTP_200_OK)

class FieldsByYearReportView(APIView):
    """
    Report endpoint returning count of active fields and total area grouped by crop Year.
    Uses SQL GROUP BY.
    """
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        report = Field.objects.filter(is_active=True).values('year').annotate(
            field_count=Count('id'),
            total_area=Sum('area')
        ).order_by('-year')
        return StandardResponse(data=list(report), status_code=status.HTTP_200_OK)

class AssetsByGrowerReportView(APIView):
    """
    Report endpoint returning count of machinery assets assigned to each Grower.
    Uses SQL JOIN and GROUP BY.
    """
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        report = Grower.objects.filter(is_active=True).annotate(
            asset_count=Count('assets', filter=Q(assets__is_active=True))
        ).values('id', 'name', 'asset_count')
        return StandardResponse(data=list(report), status_code=status.HTTP_200_OK)

class VarietySummaryReportView(APIView):
    """
    Report endpoint returning total area and count of field placements for each potato Variety.
    Uses SQL GROUP BY.
    """
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        report = Variety.objects.filter(is_active=True).values('potato_variety').annotate(
            total_area=Sum('area'),
            field_placements=Count('field', distinct=True)
        ).order_by('potato_variety')
        return StandardResponse(data=list(report), status_code=status.HTTP_200_OK)
