import logging
from apps.variety.models import Variety

logger = logging.getLogger(__name__)

class VarietyService:
    """
    Service Layer handling business operations for Potato Varieties.
    Keeps business logic out of views.py.
    """

    @staticmethod
    def create_variety(validated_data, user):
        """
        Create a new Variety mapping, tracking who created the record.
        """
        variety = Variety(
            field=validated_data['field'],
            potato_variety=validated_data['potato_variety'],
            area=validated_data['area'],
            seed=validated_data.get('seed'),
            ware=validated_data.get('ware'),
            sets=validated_data.get('sets'),
            created_by=user,
            updated_by=user,
            is_active=validated_data.get('is_active', True)
        )
        variety.save()
        logger.info(f"Variety Service: Created potato variety '{variety.potato_variety}' (ID: {variety.id}) by user {user.email}")
        return variety

    @staticmethod
    def update_variety(variety, validated_data, user):
        """
        Update an existing Variety mapping, documenting modifier credentials.
        """
        variety.field = validated_data.get('field', variety.field)
        variety.potato_variety = validated_data.get('potato_variety', variety.potato_variety)
        variety.area = validated_data.get('area', variety.area)
        variety.seed = validated_data.get('seed', variety.seed)
        variety.ware = validated_data.get('ware', variety.ware)
        variety.sets = validated_data.get('sets', variety.sets)
        variety.is_active = validated_data.get('is_active', variety.is_active)
        variety.updated_by = user
        variety.save()
        logger.info(f"Variety Service: Updated potato variety '{variety.potato_variety}' (ID: {variety.id}) by user {user.email}")
        return variety
