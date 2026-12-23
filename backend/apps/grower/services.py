import logging
from apps.grower.models import Country, Region, Grower

logger = logging.getLogger(__name__)

class GrowerService:
    """
    Service Layer handling business operations for Growers.
    Maintains clean boundaries between business logic and views.
    Injects audit tracking logs.
    """

    @staticmethod
    def create_grower(validated_data, user):
        """
        Create a new Grower record, attaching audit user links.
        """
        grower = Grower(
            name=validated_data['name'],
            country=validated_data['country'],
            region=validated_data['region'],
            email=validated_data['email'],
            phone=validated_data.get('phone', ''),
            created_by=user,
            updated_by=user,
            is_active=validated_data.get('is_active', True)
        )
        grower.save()
        logger.info(f"Grower Service: Created grower '{grower.name}' (ID: {grower.id}) by user {user.email}")
        return grower

    @staticmethod
    def update_grower(grower, validated_data, user):
        """
        Update an existing Grower record, changing updated_by audit tags.
        """
        grower.name = validated_data.get('name', grower.name)
        grower.country = validated_data.get('country', grower.country)
        grower.region = validated_data.get('region', grower.region)
        grower.email = validated_data.get('email', grower.email)
        grower.phone = validated_data.get('phone', grower.phone)
        grower.is_active = validated_data.get('is_active', grower.is_active)
        grower.updated_by = user
        grower.save()
        logger.info(f"Grower Service: Updated grower '{grower.name}' (ID: {grower.id}) by user {user.email}")
        return grower
