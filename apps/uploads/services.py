import pandas as pd
import logging
from django.db import transaction
from django.core.validators import validate_email
from django.core.exceptions import ValidationError
from apps.grower.models import Country, Region, Grower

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
        try:
            # Read sheet using pandas
            df = pd.read_excel(file_obj)
        except Exception as e:
            logger.error(f"Upload Service: Failed parsing workbook: {str(e)}")
            return {
                "success": False,
                "error": f"Invalid Excel file format: {str(e)}",
                "details": None
            }

        # Validate columns
        required_cols = ['Grower Name', 'Country', 'Region', 'Email']
        missing_cols = [col for col in required_cols if col not in df.columns]
        if missing_cols:
            return {
                "success": False,
                "error": f"Missing required columns in Excel layout: {', '.join(missing_cols)}",
                "details": None
            }

        errors = []
        records_to_create = []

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
                if Grower.objects.filter(email=email, is_active=True).exists():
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
            return {
                "success": False,
                "error": "Validation failed for Excel sheet rows.",
                "details": errors
            }

        # Database creation in transaction
        try:
            with transaction.atomic():
                created_count = 0
                for record in records_to_create:
                    # Ingest Country
                    country, _ = Country.objects.get_or_create(
                        name=record['country_name'],
                        defaults={'created_by': user, 'updated_by': user}
                    )
                    # Ingest Region linked to Country
                    region, _ = Region.objects.get_or_create(
                        name=record['region_name'],
                        country=country,
                        defaults={'created_by': user, 'updated_by': user}
                    )
                    # Ingest Grower
                    Grower.objects.create(
                        name=record['name'],
                        country=country,
                        region=region,
                        email=record['email'],
                        phone=record['phone'],
                        created_by=user,
                        updated_by=user
                    )
                    created_count += 1
            
            logger.info(f"Upload Service: Successfully uploaded {created_count} growers from workbook by user {user.email}")
            return {
                "success": True,
                "message": f"Successfully imported {created_count} growers from Excel workbook.",
                "created_count": created_count
            }
        except Exception as e:
            logger.error(f"Upload Service: Transaction commit failed: {str(e)}")
            return {
                "success": False,
                "error": "Database entry failed during transaction commit.",
                "details": [str(e)]
            }
