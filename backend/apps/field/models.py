
from django.db import models
from django.conf import settings

class SoilType(models.Model):
    name = models.CharField(max_length=100)
    code = models.CharField(max_length=20, unique=True)
    description = models.TextField(null=True, blank=True)
    characteristics = models.TextField(null=True, blank=True)
    status = models.CharField(max_length=20, default='ACTIVE')

class IrrigationType(models.Model):
    name = models.CharField(max_length=100)
    code = models.CharField(max_length=20, unique=True)
    description = models.TextField(null=True, blank=True)
    status = models.CharField(max_length=20, default='ACTIVE')

class Field(models.Model):
    field_code = models.CharField(max_length=50, unique=True)
    name = models.CharField(max_length=150)
    grower = models.ForeignKey('grower.Grower', on_delete=models.CASCADE, related_name='fields')
    location = models.ForeignKey('grower.Location', on_delete=models.PROTECT, related_name='fields')
    area_ha = models.DecimalField(max_digits=10, decimal_places=2)
    crop_year = models.IntegerField()
    soil_type = models.ForeignKey(SoilType, on_delete=models.SET_NULL, null=True, related_name='fields')
    irrigation_type = models.ForeignKey(IrrigationType, on_delete=models.SET_NULL, null=True, related_name='fields')
    planting_date = models.DateField(null=True, blank=True)
    expected_harvest_date = models.DateField(null=True, blank=True)
    actual_harvest_date = models.DateField(null=True, blank=True)
    latitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    longitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    is_private = models.BooleanField(default=False)
    status = models.CharField(max_length=20, default='ACTIVE')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    created_by = models.ForeignKey(settings.AUTH_USER_MODEL, null=True, on_delete=models.SET_NULL, related_name='+')
    updated_by = models.ForeignKey(settings.AUTH_USER_MODEL, null=True, on_delete=models.SET_NULL, related_name='+')
