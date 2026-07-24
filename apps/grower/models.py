from django.db import models
from apps.audit.models import AuditModel

class Country(AuditModel):
    """
    Country table to store geographical country metadata.
    """
    name = models.CharField(max_length=100, unique=True, verbose_name="Country Name")

    class Meta:
        db_table = 'countries'
        verbose_name = 'country'
        verbose_name_plural = 'countries'
        ordering = ['name']

    def __str__(self):
        return self.name

class Region(AuditModel):
    """
    Region table representing divisions within a country.
    """
    name = models.CharField(max_length=100, verbose_name="Region Name")
    country = models.ForeignKey(Country, on_delete=models.CASCADE, related_name='regions', verbose_name="Country")

    class Meta:
        db_table = 'regions'
        verbose_name = 'region'
        verbose_name_plural = 'regions'
        unique_together = ('name', 'country')
        ordering = ['name']

    def __str__(self):
        return f"{self.name}, {self.country.name}"

class Grower(AuditModel):
    """
    Grower table storing agricultural entity accounts.
    """
    name = models.CharField(max_length=150, verbose_name="Grower Name")
    country = models.ForeignKey(Country, on_delete=models.PROTECT, related_name='growers', verbose_name="Country")
    region = models.ForeignKey(Region, on_delete=models.PROTECT, related_name='growers', verbose_name="Region")
    email = models.EmailField(unique=True, verbose_name="Email Address")
    phone = models.CharField(max_length=20, blank=True, verbose_name="Phone Number")

    class Meta:
        db_table = 'growers'
        verbose_name = 'grower'
        verbose_name_plural = 'growers'
        ordering = ['name']

    def __str__(self):
        return self.name
