from django.db import models
from apps.audit.models import AuditModel
from apps.grower.models import Grower

class Field(AuditModel):
    """
    Field table representing crop grounds owned by Growers.
    Inherits from abstract base AuditModel.
    """
    grower = models.ForeignKey(Grower, on_delete=models.CASCADE, related_name='fields', verbose_name="Grower")
    name = models.CharField(max_length=150, verbose_name="Field Name")
    year = models.IntegerField(verbose_name="Crop Year")
    area = models.DecimalField(max_digits=10, decimal_places=2, verbose_name="Area (ha)")
    irrigation = models.BooleanField(default=False, verbose_name="Has Irrigation")
    gps = models.CharField(max_length=255, blank=True, verbose_name="GPS Coordinates")
    private = models.BooleanField(default=False, verbose_name="Is Private Field")

    class Meta:
        db_table = 'fields'
        verbose_name = 'field'
        verbose_name_plural = 'fields'
        ordering = ['-year', 'name']

    def __str__(self):
        return f"{self.name} ({self.year})"
