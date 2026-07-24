from django.db import models
from django.conf import settings

class AuditModel(models.Model):
    """
    Abstract base model that holds standard audit fields:
    created_at, updated_at, created_by, updated_by, and is_active.
    """
    created_at = models.DateTimeField(auto_now_add=True, help_text="Timestamp when the record was created.")
    updated_at = models.DateTimeField(auto_now=True, help_text="Timestamp when the record was last updated.")
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="%(app_label)s_%(class)s_created_by",
        help_text="User who created this record."
    )
    updated_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="%(app_label)s_%(class)s_updated_by",
        help_text="User who last updated this record."
    )
    is_active = models.BooleanField(default=True, help_text="Boolean flag to denote soft-deletion / active status.")

    class Meta:
        abstract = True
