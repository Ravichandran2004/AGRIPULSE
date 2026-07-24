from django.db import models
from apps.audit.models import AuditModel
from apps.grower.models import Grower

class Asset(AuditModel):
    """
    Asset table representing machinery and devices assigned to Growers.
    """
    ASSET_TYPES = [
        ('HARVESTER', 'Harvester'),
        ('HANDHELD', 'Handheld'),
        ('SENSOR', 'Sensor'),
    ]
    
    STATUS_CHOICES = [
        ('ACTIVE', 'Active'),
        ('INACTIVE', 'Inactive'),
    ]

    grower = models.ForeignKey(Grower, on_delete=models.CASCADE, related_name='assets', verbose_name="Grower")
    machine_name = models.CharField(max_length=150, verbose_name="Machine Name")
    machine_code = models.CharField(max_length=100, unique=True, verbose_name="Machine Code")
    asset_type = models.CharField(max_length=30, choices=ASSET_TYPES, verbose_name="Asset Type")
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='ACTIVE', verbose_name="Status")
    assignment_date = models.DateField(null=True, blank=True, verbose_name="Assignment Date")

    class Meta:
        db_table = 'assets'
        verbose_name = 'asset'
        verbose_name_plural = 'assets'
        ordering = ['machine_name']

    def __str__(self):
        return f"{self.machine_name} ({self.machine_code})"
