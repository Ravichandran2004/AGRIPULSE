import logging
from apps.field.models import Field

logger = logging.getLogger(__name__)

class FieldService:
    """
    Service Layer handling business operations for Crop Fields.
    Keeps business logic out of views.py.
    """

    @staticmethod
    def create_field(validated_data, user):
        """
        Create a new Field record with user audit mappings.
        """
        field = Field(
            grower=validated_data['grower'],
            name=validated_data['name'],
            year=validated_data['year'],
            area=validated_data['area'],
            irrigation=validated_data.get('irrigation', False),
            gps=validated_data.get('gps', ''),
            private=validated_data.get('private', False),
            created_by=user,
            updated_by=user,
            is_active=validated_data.get('is_active', True)
        )
        field.save()
        logger.info(f"Field Service: Created field '{field.name}' (ID: {field.id}) by user {user.email}")
        return field

    @staticmethod
    def update_field(field, validated_data, user):
        """
        Update field properties and record audit modifier user.
        """
        field.grower = validated_data.get('grower', field.grower)
        field.name = validated_data.get('name', field.name)
        field.year = validated_data.get('year', field.year)
        field.area = validated_data.get('area', field.area)
        field.irrigation = validated_data.get('irrigation', field.irrigation)
        field.gps = validated_data.get('gps', field.gps)
        field.private = validated_data.get('private', field.private)
        field.is_active = validated_data.get('is_active', field.is_active)
        field.updated_by = user
        field.save()
        logger.info(f"Field Service: Updated field '{field.name}' (ID: {field.id}) by user {user.email}")
        return field
