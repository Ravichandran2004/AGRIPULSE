from django.db import models
from django.conf import settings
from django.utils import timezone

class SoftDeleteQuerySet(models.QuerySet):
    def delete(self, user=None):
        return self.update(is_deleted=True, deleted_at=timezone.now(), deleted_by=user)

    def alive(self):
        return self.filter(is_deleted=False)

class SoftDeleteManager(models.Manager):
    def get_queryset(self):
        return SoftDeleteQuerySet(self.model, using=self._db).filter(is_deleted=False)

    def deleted(self):
        return SoftDeleteQuerySet(self.model, using=self._db).filter(is_deleted=True)

class AuditModel(models.Model):
    """
    Abstract base model that holds standard audit fields:
    created_at, updated_at, created_by, updated_by, and is_active.
    Supports soft deletion.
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
    is_active = models.BooleanField(default=True, db_index=True, help_text="Boolean flag to denote active status.")
    is_deleted = models.BooleanField(default=False, db_index=True, help_text="Boolean flag to denote logical soft-deletion.")
    deleted_at = models.DateTimeField(null=True, blank=True, help_text="Timestamp when the record was soft-deleted.")
    deleted_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="%(app_label)s_%(class)s_deleted_by",
        help_text="User who software deleted this record."
    )

    objects = SoftDeleteManager()
    all_objects = models.Manager()

    class Meta:
        abstract = True

    def delete(self, user=None, *args, **kwargs):
        self.is_deleted = True
        self.deleted_at = timezone.now()
        if user:
            self.deleted_by = user
        self.save()


class AuditLog(models.Model):
    """
    Model storing systemic administrative events, audit logs,
    and security actions performed by platform users.
    """
    ACTION_CHOICES = (
        ('CREATE', 'Create'),
        ('UPDATE', 'Update'),
        ('DELETE', 'Delete'),
        ('LOGIN', 'Login'),
        ('LOGOUT', 'Logout'),
        ('IMPORT', 'Import'),
        ('EXPORT', 'Export'),
        ('ACTIVATE', 'Activate'),
        ('DEACTIVATE', 'Deactivate'),
    )

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="audit_logs",
        help_text="User who triggered this action."
    )
    action = models.CharField(
        max_length=20,
        choices=ACTION_CHOICES,
        db_index=True,
        help_text="Type of action performed."
    )
    module = models.CharField(
        max_length=50,
        db_index=True,
        help_text="Component module target name (e.g. Grower, Field)."
    )
    record_id = models.CharField(
        max_length=50,
        null=True,
        blank=True,
        db_index=True,
        help_text="Database key identifier for the modified row."
    )
    timestamp = models.DateTimeField(
        auto_now_add=True,
        db_index=True,
        help_text="Date/time when the event occurred."
    )
    description = models.TextField(
        help_text="Detailed description of the transaction action."
    )

    class Meta:
        db_table = 'audit_logs'
        ordering = ['-timestamp']
        verbose_name = 'audit log'
        verbose_name_plural = 'audit logs'

    def __str__(self):
        username = self.user.username if self.user else "System"
        return f"{username} - {self.action} on {self.module} ({self.timestamp})"

