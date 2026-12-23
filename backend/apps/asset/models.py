
from django.db import models
from django.conf import settings

class AssetType(models.Model):
    name = models.CharField(max_length=100)
    code = models.CharField(max_length=20, unique=True)
    description = models.TextField(null=True, blank=True)
    status = models.CharField(max_length=20, default='ACTIVE')

class Asset(models.Model):
    asset_code = models.CharField(max_length=50, unique=True)
    name = models.CharField(max_length=150)
    asset_type = models.ForeignKey(AssetType, on_delete=models.PROTECT, related_name='assets')
    grower = models.ForeignKey('grower.Grower', on_delete=models.CASCADE, related_name='assets')
    field = models.ForeignKey('field.Field', on_delete=models.SET_NULL, null=True, blank=True, related_name='assets')
    hardware_id = models.CharField(max_length=100, null=True, blank=True)
    serial_number = models.CharField(max_length=100, null=True, blank=True)
    deployment_date = models.DateField(null=True, blank=True)
    status = models.CharField(max_length=20, default='ACTIVE')
    last_seen_at = models.DateTimeField(null=True, blank=True)
    notes = models.TextField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    created_by = models.ForeignKey(settings.AUTH_USER_MODEL, null=True, on_delete=models.SET_NULL, related_name='+')
    updated_by = models.ForeignKey(settings.AUTH_USER_MODEL, null=True, on_delete=models.SET_NULL, related_name='+')

class AssetAssignment(models.Model):
    asset = models.ForeignKey(Asset, on_delete=models.CASCADE, related_name='assignments')
    grower = models.ForeignKey('grower.Grower', on_delete=models.CASCADE, related_name='asset_assignments')
    field = models.ForeignKey('field.Field', on_delete=models.SET_NULL, null=True, blank=True, related_name='asset_assignments')
    deployment_date = models.DateField(null=True, blank=True)
    return_date = models.DateField(null=True, blank=True)
    status = models.CharField(max_length=20, default='ACTIVE')
    notes = models.TextField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
