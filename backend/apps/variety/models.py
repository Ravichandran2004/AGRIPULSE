
from django.db import models

class Crop(models.Model):
    name = models.CharField(max_length=100)
    code = models.CharField(max_length=20, unique=True)
    description = models.TextField(null=True, blank=True)
    status = models.CharField(max_length=20, default='ACTIVE')

class Variety(models.Model):
    crop = models.ForeignKey(Crop, on_delete=models.CASCADE, related_name='varieties')
    name = models.CharField(max_length=100)
    code = models.CharField(max_length=20, unique=True, null=True)
    description = models.TextField(null=True, blank=True)
    maturity_days = models.IntegerField(null=True, blank=True)
    expected_yield_per_ha = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    status = models.CharField(max_length=20, default='ACTIVE')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

class FieldVariety(models.Model):
    field = models.ForeignKey('field.Field', on_delete=models.CASCADE, related_name='field_varieties')
    variety = models.ForeignKey(Variety, on_delete=models.CASCADE, related_name='fields')
    planted_area_ha = models.DecimalField(max_digits=10, decimal_places=2, null=True)
    seed_percentage = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True)
    ware_percentage = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True)
    sets = models.IntegerField(null=True, blank=True)
    planting_date = models.DateField(null=True, blank=True)
    expected_harvest_date = models.DateField(null=True, blank=True)
    status = models.CharField(max_length=20, default='ACTIVE')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
