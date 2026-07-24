from django.db import models
from apps.audit.models import AuditModel
from apps.field.models import Field

class Variety(AuditModel):
    """
    Potato Variety table representing potato varieties planted in a Field.
    Inherits from abstract base AuditModel.
    """
    field = models.ForeignKey(Field, on_delete=models.CASCADE, related_name='varieties', verbose_name="Field")
    potato_variety = models.CharField(max_length=150, verbose_name="Potato Variety")
    area = models.DecimalField(max_digits=10, decimal_places=2, verbose_name="Area (ha)")
    seed = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True, verbose_name="Seed Rate")
    ware = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True, verbose_name="Ware Quantity")
    sets = models.IntegerField(null=True, blank=True, verbose_name="Sets Count")

    class Meta:
        db_table = 'varieties'
        verbose_name = 'variety'
        verbose_name_plural = 'varieties'
        ordering = ['potato_variety']

    def __str__(self):
        return f"{self.potato_variety} ({self.field.name})"
