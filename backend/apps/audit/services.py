import logging
from apps.audit.models import AuditLog

logger = logging.getLogger('agripulse')

class AuditLogService:
    """
    Service layer providing unified hooks for event logging,
    writing concurrently to the database AuditLog model and harvesteye_lite.log file.
    """

    @staticmethod
    def log_action(user, action, module, record_id=None, description=""):
        try:
            # Save to Database
            log_entry = AuditLog.objects.create(
                user=user,
                action=action,
                module=module,
                record_id=str(record_id) if record_id else None,
                description=description
            )
            
            # Log to File
            username = user.email if user else "System"
            logger.info(
                f"[AUDIT] User: {username} | Action: {action} | Module: {module} | Record ID: {record_id} | Msg: {description}"
            )
            return log_entry
        except Exception as e:
            logger.error(f"[AUDIT ERROR] Failed creating audit log: {str(e)}")
            return None
