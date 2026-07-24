import logging
from apps.asset.models import Asset

logger = logging.getLogger(__name__)

class AssetService:
    """
    Service Layer handling business operations for Assets.
    Keeps business logic out of views.py.
    """

    @staticmethod
    def create_asset(validated_data, user):
        """
        Create a new Asset with user audit details.
        """
        asset = Asset(
            grower=validated_data['grower'],
            machine_name=validated_data['machine_name'],
            machine_code=validated_data['machine_code'],
            asset_type=validated_data['asset_type'],
            status=validated_data.get('status', 'ACTIVE'),
            assignment_date=validated_data.get('assignment_date'),
            created_by=user,
            updated_by=user,
            is_active=validated_data.get('is_active', True)
        )
        asset.save()
        logger.info(f"Asset Service: Created asset '{asset.machine_name}' (Code: {asset.machine_code}) by user {user.email}")
        return asset

    @staticmethod
    def update_asset(asset, validated_data, user):
        """
        Update an existing Asset properties.
        """
        asset.grower = validated_data.get('grower', asset.grower)
        asset.machine_name = validated_data.get('machine_name', asset.machine_name)
        asset.machine_code = validated_data.get('machine_code', asset.machine_code)
        asset.asset_type = validated_data.get('asset_type', asset.asset_type)
        asset.status = validated_data.get('status', asset.status)
        asset.assignment_date = validated_data.get('assignment_date', asset.assignment_date)
        asset.is_active = validated_data.get('is_active', asset.is_active)
        asset.updated_by = user
        asset.save()
        logger.info(f"Asset Service: Updated asset '{asset.machine_name}' (ID: {asset.id}) by user {user.email}")
        return asset

    @staticmethod
    def set_asset_status(asset, status_value, user):
        """
        Change status of an asset (ACTIVE/INACTIVE).
        """
        asset.status = status_value.upper()
        asset.updated_by = user
        asset.save()
        logger.info(f"Asset Service: Changed status of asset '{asset.machine_name}' (ID: {asset.id}) to {status_value} by user {user.email}")
        return asset
