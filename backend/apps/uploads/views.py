import io
import openpyxl
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.utils import get_column_letter

from django.http import HttpResponse
from rest_framework import views, viewsets, status, permissions
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser

from apps.common.responses import StandardResponse
from apps.uploads.models import ImportHistory
from apps.uploads.serializers import ImportHistorySerializer
from apps.uploads.services import UploadService
from apps.grower.models import Grower
from apps.field.models import Field
from apps.variety.models import Variety
from apps.asset.models import Asset
from apps.audit.services import AuditLogService


def style_worksheet(ws, title="Sheet"):
    """Applies premium AgriPulse header styling and auto-fits columns."""
    ws.title = title
    header_fill = PatternFill(start_color="166534", end_color="166534", fill_type="solid") # Dark emerald green
    header_font = Font(name="Segoe UI", size=11, bold=True, color="FFFFFF")
    data_font = Font(name="Segoe UI", size=10)
    thin_border = Border(
        left=Side(style="thin", color="E2E8F0"),
        right=Side(style="thin", color="E2E8F0"),
        top=Side(style="thin", color="E2E8F0"),
        bottom=Side(style="thin", color="E2E8F0")
    )

    for col_idx in range(1, ws.max_column + 1):
        cell = ws.cell(row=1, column=col_idx)
        cell.fill = header_fill
        cell.font = header_font
        cell.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)

    for row in ws.iter_rows(min_row=2, max_row=ws.max_row, min_col=1, max_col=ws.max_column):
        for cell in row:
            cell.font = data_font
            cell.border = thin_border
            if isinstance(cell.value, (int, float)):
                cell.alignment = Alignment(horizontal="right", vertical="center")
            else:
                cell.alignment = Alignment(horizontal="left", vertical="center")

    for col in ws.columns:
        max_len = max(len(str(cell.value or '')) for cell in col)
        col_letter = get_column_letter(col[0].column)
        ws.column_dimensions[col_letter].width = max(max_len + 4, 14)


class ExcelImportView(views.APIView):
    """
    Ingests user uploaded Excel spreadsheet (.xlsx / .xls / .csv)
    Validates mandatory columns and creates growers transactional batch.
    """
    parser_classes = [MultiPartParser, FormParser, JSONParser]
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, *args, **kwargs):
        file_obj = request.FILES.get('file')
        if not file_obj:
            return StandardResponse(
                error="No file attached. Please upload an Excel workbook (.xlsx or .xls).",
                status_code=status.HTTP_400_BAD_REQUEST
            )

        name = file_obj.name.lower()
        if not (name.endswith('.xlsx') or name.endswith('.xls') or name.endswith('.csv')):
            return StandardResponse(
                error="Unsupported file format. Please upload an .xlsx, .xls, or .csv file.",
                status_code=status.HTTP_400_BAD_REQUEST
            )

        result = UploadService.import_growers_from_excel(file_obj, request.user)
        if result.get("success"):
            return StandardResponse(data=result, status_code=status.HTTP_201_CREATED)
        else:
            return StandardResponse(
                data=result,
                error=result.get("error", "Import processing failed."),
                status_code=status.HTTP_400_BAD_REQUEST
            )


class ImportHistoryViewSet(viewsets.ReadOnlyModelViewSet):
    """
    Lists audit history of Excel imports with metrics.
    """
    queryset = ImportHistory.objects.all().order_by('-uploaded_date')
    serializer_class = ImportHistorySerializer
    permission_classes = [permissions.IsAuthenticated]

    def list(self, request, *args, **kwargs):
        queryset = self.filter_queryset(self.get_queryset())
        serializer = self.get_serializer(queryset, many=True)
        return StandardResponse(data=serializer.data)


class ExcelTemplateDownloadView(views.APIView):
    """
    Generates a pre-formatted Excel template for bulk importing growers.
    Populates up to 5 reference rows directly from the database (or headers only if empty).
    """
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        wb = openpyxl.Workbook()
        ws = wb.active
        
        headers = ['Grower Name', 'Country', 'Region', 'Email', 'Phone']
        ws.append(headers)

        growers = Grower.objects.select_related('location__region__country').all().order_by('id')[:5]
        for g in growers:
            country_name = g.location.region.country.name if g.location and g.location.region and g.location.region.country else ''
            region_name = g.location.region.name if g.location and g.location.region else ''
            ws.append([g.name, country_name, region_name, g.email or '', g.phone or ''])

        style_worksheet(ws, "Grower Import Template")

        stream = io.BytesIO()
        wb.save(stream)
        stream.seek(0)

        response = HttpResponse(
            stream.getvalue(),
            content_type='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        )
        response['Content-Disposition'] = 'attachment; filename="AgriPulse_Growers_Template.xlsx"'
        return response


class ExcelExportView(views.APIView):
    """
    Exports live platform data to Microsoft Excel workbook.
    Supported types: growers, fields, varieties, all
    """
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        export_type = request.query_params.get('type', 'growers').lower()
        wb = openpyxl.Workbook()
        # Remove default sheet
        wb.remove(wb.active)

        user = request.user if getattr(request.user, 'is_authenticated', False) else None

        if export_type in ['growers', 'all']:
            ws_growers = wb.create_sheet(title="Growers Registry")
            ws_growers.append(['Grower Code', 'Grower Name', 'Country', 'Region', 'Location', 'Email', 'Phone', 'Status', 'Onboarded Date'])
            
            growers = Grower.objects.select_related('location__region__country').all().order_by('id')
            for g in growers:
                c_name = g.location.region.country.name if g.location and g.location.region and g.location.region.country else '-'
                r_name = g.location.region.name if g.location and g.location.region else '-'
                l_name = g.location.name if g.location else '-'
                ws_growers.append([
                    g.grower_code,
                    g.name,
                    c_name,
                    r_name,
                    l_name,
                    g.email or '-',
                    g.phone or '-',
                    g.status,
                    str(g.onboarding_date or g.created_at.date() if g.created_at else '-')
                ])
            style_worksheet(ws_growers, "Growers Registry")

        if export_type in ['fields', 'all']:
            ws_fields = wb.create_sheet(title="Cultivated Fields")
            ws_fields.append(['Field Code', 'Field Name', 'Grower Code', 'Grower Name', 'Country', 'Region', 'Area (ha)', 'Status', 'Created Date'])
            
            fields = Field.objects.select_related('grower', 'location__region__country').all().order_by('id')
            for f in fields:
                g_code = f.grower.grower_code if f.grower else '-'
                g_name = f.grower.name if f.grower else '-'
                c_name = f.location.region.country.name if f.location and f.location.region and f.location.region.country else '-'
                r_name = f.location.region.name if f.location and f.location.region else '-'
                ws_fields.append([
                    f.field_code,
                    f.name,
                    g_code,
                    g_name,
                    c_name,
                    r_name,
                    float(f.area_ha or 0.0),
                    f.status,
                    str(f.created_at.date() if f.created_at else '-')
                ])
            style_worksheet(ws_fields, "Cultivated Fields")

        if export_type in ['varieties', 'all']:
            ws_var = wb.create_sheet(title="Potato Varieties")
            ws_var.append(['Variety Code', 'Variety Name', 'Crop', 'Description', 'Maturity (Days)', 'Expected Yield (t/ha)', 'Status'])
            
            varieties = Variety.objects.select_related('crop').all().order_by('name')
            for v in varieties:
                ws_var.append([
                    v.code or '-',
                    v.name,
                    v.crop.name if v.crop else '-',
                    v.description or '-',
                    v.maturity_days or '-',
                    float(v.expected_yield_per_ha or 0.0),
                    v.status
                ])
            style_worksheet(ws_var, "Potato Varieties")

        if export_type in ['assets', 'all']:
            ws_assets = wb.create_sheet(title="Fleet Telemetry")
            ws_assets.append(['Asset Code', 'Asset Name', 'Asset Type', 'Assigned Grower', 'Hardware ID', 'Serial Number', 'Status'])
            
            assets = Asset.objects.select_related('asset_type', 'grower').all().order_by('id')
            for a in assets:
                ws_assets.append([
                    a.asset_code,
                    a.name,
                    a.asset_type.name if a.asset_type else '-',
                    a.grower.name if a.grower else '-',
                    a.hardware_id or '-',
                    a.serial_number or '-',
                    a.status
                ])
            style_worksheet(ws_assets, "Fleet Telemetry")

        AuditLogService.log_action(
            user=user,
            action='EXPORT',
            module='Uploads',
            description=f"Exported platform data for type '{export_type}' to Excel."
        )

        stream = io.BytesIO()
        wb.save(stream)
        stream.seek(0)

        filename_map = {
            'growers': 'AgriPulse_Growers_Registry.xlsx',
            'fields': 'AgriPulse_Cultivated_Fields.xlsx',
            'varieties': 'AgriPulse_Potato_Varieties.xlsx',
            'assets': 'AgriPulse_Fleet_Telemetry.xlsx',
            'all': 'AgriPulse_Master_Enterprise_Dataset.xlsx'
        }
        filename = filename_map.get(export_type, f'AgriPulse_{export_type}_Export.xlsx')

        response = HttpResponse(
            stream.getvalue(),
            content_type='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        )
        response['Content-Disposition'] = f'attachment; filename="{filename}"'
        return response
