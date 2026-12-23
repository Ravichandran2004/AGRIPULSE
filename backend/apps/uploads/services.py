import pandas as pd
import logging
from django.db import transaction
from django.core.validators import validate_email
from django.core.exceptions import ValidationError
from apps.grower.models import Country, Region, Grower
from apps.uploads.models import ImportHistory
from apps.audit.services import AuditLogService

logger = logging.getLogger(__name__)

class UploadService:
    """
    Service Layer management for files ingestion and pandas workbook parsing.
    Maintains clean boundaries between business logic and views.
    """

    @staticmethod
    def import_growers_from_excel(file_obj, user):
        """
        Parses an Excel workbook containing Growers, validates columns,
        runs validation checks per row, and commits all or nothing.
        """
        filename = getattr(file_obj, 'name', 'unknown_upload.xlsx')
        
        try:
            # Read sheet using pandas
            df = pd.read_excel(file_obj)
        except Exception as e:
            logger.error(f"Upload Service: Failed parsing workbook: {str(e)}")
            safe_user = user if getattr(user, 'is_authenticated', False) else None
            ImportHistory.objects.create(
                filename=filename,
                uploaded_by=safe_user,
                total_rows=0,
                success_rows=0,
                failed_rows=0,
                status='FAILED'
            )
            AuditLogService.log_action(
                user=safe_user,
                action='IMPORT',
                module='Uploads',
                description=f"Excel import from '{filename}' failed to parse: {str(e)}"
            )
            return {
                "success": False,
                "error": f"Invalid Excel file format: {str(e)}",
                "details": None
            }

        # Validate columns
        required_cols = ['Grower Name', 'Country', 'Region', 'Email']
        missing_cols = [col for col in required_cols if col not in df.columns]
        if missing_cols:
            safe_user = user if getattr(user, 'is_authenticated', False) else None
            ImportHistory.objects.create(
                filename=filename,
                uploaded_by=safe_user,
                total_rows=len(df),
                success_rows=0,
                failed_rows=len(df),
                status='FAILED'
            )
            AuditLogService.log_action(
                user=user,
                action='IMPORT',
                module='Uploads',
                description=f"Excel import from '{filename}' failed: Missing columns: {', '.join(missing_cols)}"
            )
            return {
                "success": False,
                "error": f"Missing required columns in Excel layout: {', '.join(missing_cols)}",
                "details": None
            }

        errors = []
        records_to_create = []
        total_rows = len(df)

        # Iterate and validate each row
        for idx, row in df.iterrows():
            row_num = idx + 2  # Excel row number (1-indexed + header)
            name = str(row['Grower Name']).strip() if pd.notnull(row['Grower Name']) else ""
            country_name = str(row['Country']).strip() if pd.notnull(row['Country']) else ""
            region_name = str(row['Region']).strip() if pd.notnull(row['Region']) else ""
            email = str(row['Email']).strip() if pd.notnull(row['Email']) else ""
            phone = str(row['Phone']).strip() if pd.notnull(row['Phone']) else ""

            # Check mandatory values
            if not name:
                errors.append(f"Row {row_num}: 'Grower Name' is empty.")
            if not country_name:
                errors.append(f"Row {row_num}: 'Country' is empty.")
            if not region_name:
                errors.append(f"Row {row_num}: 'Region' is empty.")
            if not email:
                errors.append(f"Row {row_num}: 'Email' is empty.")

            # Validate email syntax
            if email:
                try:
                    validate_email(email)
                except ValidationError:
                    errors.append(f"Row {row_num}: Email '{email}' is invalid.")

            # Check email uniqueness
            if email:
                # Check Database
                if Grower.objects.filter(email=email).exists():
                    errors.append(f"Row {row_num}: Grower with email '{email}' already exists.")
                # Check in current Excel batch list
                if any(x['email'] == email for x in records_to_create):
                    errors.append(f"Row {row_num}: Duplicate email '{email}' in target Excel workbook.")

            if errors:
                continue

            records_to_create.append({
                "row_num": row_num,
                "name": name,
                "country_name": country_name,
                "region_name": region_name,
                "email": email,
                "phone": phone
            })

        # Return errors if validation fails on any row
        if errors:
            ImportHistory.objects.create(
                filename=filename,
                uploaded_by=user if getattr(user, 'is_authenticated', False) else None,
                total_rows=total_rows,
                success_rows=0,
                failed_rows=total_rows,
                status='FAILED'
            )
            AuditLogService.log_action(
                user=user,
                action='IMPORT',
                module='Uploads',
                description=f"Excel import from '{filename}' failed due to validation checks: {len(errors)} errors found."
            )
            return {
                "success": False,
                "error": "Validation failed for Excel sheet rows.",
                "details": errors
            }

        # Database creation in transaction
        try:
            from apps.grower.models import Location
            with transaction.atomic():
                created_count = 0
                for record in records_to_create:
                    # Ingest Country
                    c_code = record['country_name'][:2].upper()
                    country, _ = Country.objects.get_or_create(
                        name=record['country_name'],
                        defaults={'code': c_code, 'created_by': user if getattr(user, 'is_authenticated', False) else None}
                    )
                    # Ingest Region linked to Country
                    r_code = record['region_name'][:2].upper()
                    region, _ = Region.objects.get_or_create(
                        name=record['region_name'],
                        country=country,
                        defaults={'code': r_code}
                    )
                    # Ingest Location linked to Region
                    location, _ = Location.objects.get_or_create(
                        name=f"{record['region_name']} Operations",
                        region=region,
                        defaults={'city': record['region_name'], 'status': 'ACTIVE'}
                    )
                    
                    # Generate unique grower code
                    existing_max = Grower.objects.count() + created_count + 1
                    g_code = f"G-{existing_max:03d}"
                    while Grower.objects.filter(grower_code=g_code).exists():
                        existing_max += 1
                        g_code = f"G-{existing_max:03d}"

                    # Ingest Grower
                    Grower.objects.create(
                        grower_code=g_code,
                        name=record['name'],
                        location=location,
                        email=record['email'],
                        phone=record['phone'],
                        contact_person=record['name'],
                        status='ACTIVE',
                        created_by=user if getattr(user, 'is_authenticated', False) else None,
                        updated_by=user if getattr(user, 'is_authenticated', False) else None
                    )
                    created_count += 1
            
            safe_user = user if getattr(user, 'is_authenticated', False) else None
            ImportHistory.objects.create(
                filename=filename,
                uploaded_by=safe_user,
                total_rows=total_rows,
                success_rows=created_count,
                failed_rows=0,
                status='SUCCESS'
            )
            AuditLogService.log_action(
                user=safe_user,
                action='IMPORT',
                module='Uploads',
                description=f"Excel import '{filename}' succeeded. Processed {created_count} growers."
            )
            user_email = getattr(user, 'email', 'Guest')
            logger.info(f"Upload Service: Successfully uploaded {created_count} growers from workbook by user {user_email}")
            return {
                "success": True,
                "message": f"Successfully imported {created_count} growers from Excel workbook.",
                "created_count": created_count
            }
        except Exception as e:
            logger.error(f"Upload Service: Transaction commit failed: {str(e)}")
            safe_user = user if getattr(user, 'is_authenticated', False) else None
            ImportHistory.objects.create(
                filename=filename,
                uploaded_by=safe_user,
                total_rows=total_rows,
                success_rows=0,
                failed_rows=total_rows,
                status='FAILED'
            )
            AuditLogService.log_action(
                user=safe_user,
                action='IMPORT',
                module='Uploads',
                description=f"Excel import '{filename}' failed during database commit: {str(e)}"
            )
            return {
                "success": False,
                "error": "Database entry failed during transaction commit.",
                "details": [str(e)]
            }

