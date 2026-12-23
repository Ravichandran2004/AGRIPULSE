
from django.db import models

class CropCycle(models.Model):
    field = models.ForeignKey('field.Field', on_delete=models.CASCADE, related_name='crop_cycles')
    variety = models.ForeignKey('variety.Variety', on_delete=models.CASCADE, related_name='crop_cycles')
    crop_year = models.IntegerField()
    planting_date = models.DateField(null=True, blank=True)
    expected_harvest_date = models.DateField(null=True, blank=True)
    actual_harvest_date = models.DateField(null=True, blank=True)
    growth_days = models.IntegerField(null=True, blank=True)
    status = models.CharField(max_length=20, default='ACTIVE')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

class GrowthStage(models.Model):
    crop_cycle = models.ForeignKey(CropCycle, on_delete=models.CASCADE, related_name='growth_stages')
    stage_name = models.CharField(max_length=100)
    start_date = models.DateField(null=True, blank=True)
    end_date = models.DateField(null=True, blank=True)
    duration_days = models.IntegerField(null=True, blank=True)
    notes = models.TextField(null=True, blank=True)

class Harvest(models.Model):
    grower = models.ForeignKey('grower.Grower', on_delete=models.CASCADE, related_name='harvests')
    field = models.ForeignKey('field.Field', on_delete=models.CASCADE, related_name='harvests')
    variety = models.ForeignKey('variety.Variety', on_delete=models.CASCADE, related_name='harvests')
    asset = models.ForeignKey('asset.Asset', on_delete=models.SET_NULL, null=True, blank=True, related_name='harvests')
    harvest_date = models.DateField()
    harvested_area_ha = models.DecimalField(max_digits=10, decimal_places=2)
    total_yield_tonnes = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    seed_yield_tonnes = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    ware_yield_tonnes = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    waste_yield_tonnes = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    quality_grade = models.CharField(max_length=50, null=True, blank=True)
    notes = models.TextField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

class Yield(models.Model):
    harvest = models.ForeignKey(Harvest, on_delete=models.CASCADE, related_name='yields')
    field = models.ForeignKey('field.Field', on_delete=models.CASCADE, related_name='yields')
    variety = models.ForeignKey('variety.Variety', on_delete=models.CASCADE, related_name='yields')
    measurement_date = models.DateField()
    total_yield_tonnes = models.DecimalField(max_digits=10, decimal_places=2)
    yield_per_ha = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    quality_grade = models.CharField(max_length=50, null=True, blank=True)
    notes = models.TextField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
