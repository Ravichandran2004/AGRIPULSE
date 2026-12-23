from django.db.models import Count, Sum, Avg, F
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from apps.grower.models import Grower, Country, Region
from apps.field.models import Field
from apps.variety.models import Variety, FieldVariety
from apps.asset.models import Asset
from apps.harvest.models import Harvest, Yield


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def kpi_summary(request):
    """
    Returns high-level aggregate KPI metrics across all agricultural data.
    """
    total_growers = Grower.objects.count()
    total_fields = Field.objects.count()
    total_area = Field.objects.aggregate(s=Sum('area_ha'))['s'] or 0
    total_assets = Asset.objects.count()
    active_assets = Asset.objects.filter(status='ACTIVE').count()
    
    harvest_agg = Harvest.objects.aggregate(
        total_tonnes=Sum('total_yield_tonnes'),
        harvested_area=Sum('harvested_area_ha')
    )
    total_yield_tonnes = harvest_agg['total_tonnes'] or 0
    harvested_area = harvest_agg['harvested_area'] or 0
    avg_yield_per_ha = (float(total_yield_tonnes) / float(harvested_area)) if harvested_area > 0 else 0

    top_variety = (
        FieldVariety.objects
        .values('variety__name')
        .annotate(total_area=Sum('planted_area_ha'))
        .order_by('-total_area')
        .first()
    )

    data = {
        'total_growers': total_growers,
        'total_fields': total_fields,
        'total_area_ha': float(total_area),
        'total_assets': total_assets,
        'active_assets': active_assets,
        'total_yield_tonnes': float(total_yield_tonnes),
        'harvested_area_ha': float(harvested_area),
        'avg_yield_per_ha': round(avg_yield_per_ha, 2),
        'total_varieties': Variety.objects.count(),
        'countries_count': Country.objects.count(),
        'top_variety_name': top_variety['variety__name'] if top_variety else 'N/A',
        'top_variety_area': float(top_variety['total_area']) if top_variety else 0
    }
    return Response({'success': True, 'data': data})


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def growers_by_country(request):
    """
    Returns grower counts and associated field acreage grouped by country.
    """
    rows = (
        Country.objects
        .annotate(
            grower_count=Count('regions__locations__growers', distinct=True),
            total_field_area=Sum('regions__locations__growers__fields__area_ha')
        )
        .values('name', 'code', 'grower_count', 'total_field_area')
        .order_by('-grower_count')
    )
    result = [
        {
            'country': r['name'],
            'code': r['code'],
            'count': r['grower_count'],
            'total_area': float(r['total_field_area'] or 0)
        }
        for r in rows
    ]
    return Response({'success': True, 'data': result})


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def growers_by_region(request):
    """
    Returns grower counts grouped by administrative region.
    """
    country_filter = request.query_params.get('country')
    qs = Region.objects.select_related('country')
    if country_filter:
        qs = qs.filter(country__name__icontains=country_filter)
        
    qs = qs.annotate(
        grower_count=Count('locations__growers', distinct=True),
        field_count=Count('locations__growers__fields', distinct=True)
    ).order_by('-grower_count')
    
    result = [
        {
            'region': r.name,
            'code': r.code,
            'country': r.country.name,
            'grower_count': r.grower_count,
            'field_count': r.field_count
        }
        for r in qs
    ]
    return Response({'success': True, 'data': result})


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def fields_by_year(request):
    """
    Returns annual progression of managed field acreage and plot counts.
    """
    rows = (
        Field.objects.all()
        .values('crop_year')
        .annotate(count=Count('id'), total_area=Sum('area_ha'), avg_area=Avg('area_ha'))
        .order_by('crop_year')
    )
    result = [
        {
            'year': r['crop_year'],
            'count': r['count'],
            'total_area': float(r['total_area'] or 0),
            'avg_area': round(float(r['avg_area'] or 0), 2)
        }
        for r in rows
    ]
    return Response({'success': True, 'data': result})


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def variety_summary(request):
    """
    Returns variety distribution with acreage, field counts, and market share percentage.
    """
    year_filter = request.query_params.get('year')
    qs = FieldVariety.objects.all()
    if year_filter:
        qs = qs.filter(field__crop_year=year_filter)

    total_planted = qs.aggregate(s=Sum('planted_area_ha'))['s'] or 0

    rows = (
        qs
        .values('variety__name', 'variety__code')
        .annotate(
            total_area=Sum('planted_area_ha'),
            field_count=Count('field', distinct=True),
            avg_field_area=Avg('planted_area_ha')
        )
        .order_by('-total_area')
    )

    result = [
        {
            'potato_variety': r['variety__name'],
            'variety_code': r['variety__code'],
            'total_area': float(r['total_area'] or 0),
            'field_count': r['field_count'],
            'avg_area': round(float(r['avg_field_area'] or 0), 2),
            'percentage': round((float(r['total_area'] or 0) / float(total_planted) * 100), 1) if total_planted > 0 else 0
        }
        for r in rows
    ]
    return Response({'success': True, 'data': result, 'total_planted_area': float(total_planted)})


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def harvest_yield_summary(request):
    """
    Returns harvested outputs, yields (tonnes/ha), and quality breakdown per variety.
    """
    harvests = (
        Harvest.objects
        .select_related('variety', 'grower', 'field')
        .order_by('-harvest_date')
    )
    
    variety_filter = request.query_params.get('variety')
    if variety_filter:
        harvests = harvests.filter(variety__name__icontains=variety_filter)

    result = []
    for h in harvests:
        area = float(h.harvested_area_ha or 0)
        yield_tonnes = float(h.total_yield_tonnes or 0)
        yield_per_ha = round((yield_tonnes / area), 2) if area > 0 else 0
        result.append({
            'id': h.id,
            'variety': h.variety.name,
            'grower': h.grower.name,
            'field': h.field.name,
            'harvest_date': str(h.harvest_date),
            'harvested_area_ha': area,
            'total_yield_tonnes': yield_tonnes,
            'yield_per_ha': yield_per_ha,
            'quality_grade': h.quality_grade or ''
        })
    return Response({'success': True, 'data': result})


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def asset_utilization_summary(request):
    """
    Returns fleet breakdown by asset type, status, and grower allocation.
    """
    by_type = list(
        Asset.objects.all()
        .values('asset_type__name')
        .annotate(count=Count('id'))
        .order_by('-count')
    )
    by_status = list(
        Asset.objects.all()
        .values('status')
        .annotate(count=Count('id'))
    )
    by_grower = list(
        Asset.objects.all()
        .values('grower__name')
        .annotate(count=Count('id'))
        .order_by('-count')
    )

    data = {
        'by_type': [{'type': item['asset_type__name'] or 'Unassigned', 'count': item['count']} for item in by_type],
        'by_status': [{'status': item['status'], 'count': item['count']} for item in by_status],
        'by_grower': [{'grower': item['grower__name'] or 'Unassigned', 'count': item['count']} for item in by_grower]
    }
    return Response({'success': True, 'data': data})


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def assets_by_grower(request):
    """
    Direct endpoint for assets per grower.
    """
    qs = (
        Asset.objects.all()
        .values('grower__name')
        .annotate(count=Count('id'))
        .order_by('-count')
    )
    result = [{'grower': r['grower__name'] or 'Unassigned', 'count': r['count']} for r in qs]
    return Response({'success': True, 'data': result})
