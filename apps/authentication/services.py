import logging
from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from rest_framework import exceptions

User = get_user_model()
logger = logging.getLogger(__name__)

class AuthService:
    """
    Service layer for Authentication operations.
    Decouples business logic from views.py.
    """
    
    @staticmethod
    def change_password(user, old_password, new_password):
        """
        Validates old password and changes it to the new validated password.
        """
        if not user.check_password(old_password):
            logger.warning(f"Authentication Service: Old password check failed for user {user.email}")
            raise exceptions.ValidationError({"old_password": "Old password is incorrect."})
            
        try:
            validate_password(new_password, user=user)
        except Exception as e:
            logger.warning(f"Authentication Service: New password validation failed for user {user.email}: {str(e)}")
            raise exceptions.ValidationError({"new_password": list(e.messages)})
            
        user.set_password(new_password)
        user.save()
        logger.info(f"Authentication Service: Password successfully changed for user {user.email}")
        return user
