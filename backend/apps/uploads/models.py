from django.db import models
from django.conf import settings

class ImportHistory(models.Model):
    """
    Tracks history of user-initiated Excel spreadsheet uploads,
    processing metrics (rows count), and transaction outcome status.
    """
    STATUS_CHOICES = (
        ('SUCCESS', 'Success'),
        ('FAILED', 'Failed'),
        ('PARTIAL', 'Partial'),
    )

    filename = models.CharField(max_length=255, db_index=True)
    uploaded_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        help_text="User who imported this file."
    )
    uploaded_date = models.DateTimeField(auto_now_add=True, db_index=True)
    total_rows = models.IntegerField(default=0)
    success_rows = models.IntegerField(default=0)
    failed_rows = models.IntegerField(default=0)
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='SUCCESS', db_index=True)

    class Meta:
        db_table = 'import_histories'
        ordering = ['-uploaded_date']
        verbose_name = 'import history'
        verbose_name_plural = 'import histories'

    def __str__(self):
        return f"{self.filename} - {self.status} ({self.uploaded_date})"
