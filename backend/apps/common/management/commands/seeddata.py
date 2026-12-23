"""
Usage: python manage.py seeddata

Seeds the database with initial reference and sample records matching the
current schema (Countries, Regions, Locations, Soil/Irrigation Types, Crops,
Varieties, Asset Types, Growers, Fields, Field Varieties, Assets, Harvests,
Yields, Products, Customers, and a sample Sales Order).

Idempotent — safe to run multiple times.
Uses an existing superuser/ADMIN user if present. If none exists, set
SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD in your environment (or run
`python manage.py createsuperuser` first).
"""
import os
from datetime import date

from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand

from apps.asset.models import Asset, AssetType
from apps.field.models import Field, IrrigationType, SoilType
from apps.grower.models import Country, Grower, Location, Region
from apps.harvest.models import Harvest, Yield
from apps.sales.models import Customer, Product, SalesOrder
from apps.variety.models import Crop, FieldVariety, Variety

User = get_user_model()


class Command(BaseCommand):
    help = 'Seed the database with initial AgriPulse data using the current schema'

    def handle(self, *args, **options):
        self.stdout.write(self.style.MIGRATE_HEADING('AgriPulse — Seeding database...'))

        u = (
            User.objects.filter(is_superuser=True).order_by('id').first()
            or User.objects.filter(role='ADMIN').order_by('id').first()
        )
        if not u:
            seed_email = os.getenv('SEED_ADMIN_EMAIL', '').strip()
            seed_password = os.getenv('SEED_ADMIN_PASSWORD', '').strip()
            seed_username = os.getenv('SEED_ADMIN_USERNAME', 'admin').strip()
            if seed_email and seed_password:
                u = User.objects.create_superuser(
                    email=seed_email,
                    username=seed_username,
                    first_name='AgriPulse',
                    last_name='Admin',
                    role='ADMIN',
                )
                u.set_password(seed_password)
                u.save()
                self.stdout.write(f'  Created admin user: {seed_email}')
            else:
                self.stdout.write(
                    self.style.WARNING(
                        '  No admin user found. Run `python manage.py createsuperuser` first, '
                        'or set SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD in your environment.'
                    )
                )
                return

        # ─── COUNTRIES ────────────────────────────────────────────────
        be, _ = Country.objects.get_or_create(name='Belgium', code='BE')
        nl, _ = Country.objects.get_or_create(name='Netherlands', code='NL')
        ie, _ = Country.objects.get_or_create(name='Ireland', code='IE')
        gb, _ = Country.objects.get_or_create(name='United Kingdom', code='GB')
        de, _ = Country.objects.get_or_create(name='Germany', code='DE')

        # ─── REGIONS ──────────────────────────────────────────────────
        wf, _ = Region.objects.get_or_create(country=be, name='West Flanders', code='WF')
        ef, _ = Region.objects.get_or_create(country=be, name='East Flanders', code='EF')
        fl, _ = Region.objects.get_or_create(country=nl, name='Flevoland', code='FL')
        gr, _ = Region.objects.get_or_create(country=nl, name='Groningen', code='GR')
        mu, _ = Region.objects.get_or_create(country=ie, name='Munster', code='MU')
        sc, _ = Region.objects.get_or_create(country=gb, name='Scotland', code='SC')
        en, _ = Region.objects.get_or_create(country=gb, name='East Anglia', code='EA')
        bav, _ = Region.objects.get_or_create(country=de, name='Bavaria', code='BA')

        # ─── LOCATIONS ────────────────────────────────────────────────
        bruges, _ = Location.objects.get_or_create(region=wf, name='Bruges', defaults={'city': 'Bruges'})
        ghent, _ = Location.objects.get_or_create(region=ef, name='Ghent', defaults={'city': 'Ghent'})
        almere, _ = Location.objects.get_or_create(region=fl, name='Almere', defaults={'city': 'Almere'})
        gronn, _ = Location.objects.get_or_create(region=gr, name='Groningen', defaults={'city': 'Groningen'})
        cork, _ = Location.objects.get_or_create(region=mu, name='Cork', defaults={'city': 'Cork'})
        ayr, _ = Location.objects.get_or_create(region=sc, name='Ayr', defaults={'city': 'Ayr'})
        norwich, _ = Location.objects.get_or_create(region=en, name='Norwich', defaults={'city': 'Norwich'})
        munich, _ = Location.objects.get_or_create(region=bav, name='Munich Rural', defaults={'city': 'Munich'})

        # ─── SOIL TYPES ───────────────────────────────────────────────
        loamy, _ = SoilType.objects.get_or_create(name='Loamy', code='L')
        sandy, _ = SoilType.objects.get_or_create(name='Sandy', code='S')
        clay, _ = SoilType.objects.get_or_create(name='Clay', code='CL')
        peaty, _ = SoilType.objects.get_or_create(name='Peaty', code='PE')

        # ─── IRRIGATION TYPES ─────────────────────────────────────────
        irr, _ = IrrigationType.objects.get_or_create(name='Irrigated', code='I')
        drip, _ = IrrigationType.objects.get_or_create(name='Drip', code='D')
        rain, _ = IrrigationType.objects.get_or_create(name='Rain-fed', code='R')

        # ─── CROPS & VARIETIES ────────────────────────────────────────
        potato, _ = Crop.objects.get_or_create(name='Potato', code='POT')
        var_data = [
            ('Agria', 'AGR', 90, 45.0),
            ('Bintje', 'BNT', 80, 38.0),
            ('Desiree', 'DES', 95, 42.0),
            ('Fontane', 'FON', 85, 44.0),
            ('King Edward', 'KE', 100, 40.0),
            ('Markies', 'MRK', 88, 43.0),
            ('Maris Piper', 'MP', 90, 41.0),
            ('Vivaldi', 'VIV', 75, 39.0),
            ('Rooster', 'ROO', 105, 37.0),
            ('Lady Claire', 'LC', 80, 46.0),
        ]
        varieties = {}
        for name, code, maturity, yph in var_data:
            v, _ = Variety.objects.get_or_create(
                code=code,
                defaults={
                    'crop': potato,
                    'name': name,
                    'maturity_days': maturity,
                    'expected_yield_per_ha': yph,
                },
            )
            varieties[code] = v

        # ─── ASSET TYPES ──────────────────────────────────────────────
        harvester_t, _ = AssetType.objects.get_or_create(name='Harvester', code='HARV')
        tractor_t, _ = AssetType.objects.get_or_create(name='Tractor', code='TRAC')
        sprayer_t, _ = AssetType.objects.get_or_create(name='Sprayer', code='SPRY')

        # ─── GROWERS ──────────────────────────────────────────────────
        grower_data = [
            ('G-001', 'Cameron Farms Ltd', bruges, u),
            ('G-002', 'Green Valley Farms', bruges, u),
            ('G-003', 'Van der Berg Agro', gronn, u),
            ('G-004', 'Flevo Green BV', almere, u),
            ('G-005', 'De Vries Agri', almere, u),
            ('G-006', "O'Sullivan Potatoes", cork, u),
            ('G-007', 'Kerry Farm Produce', cork, u),
            ('G-008', 'Ghent Agri Co', ghent, u),
            ('G-009', 'Ayr Agriculture Ltd', ayr, u),
            ('G-010', 'East Anglian Farms', norwich, u),
            ('G-011', 'Bavaria Roots GmbH', munich, u),
        ]
        growers = {}
        for code, name, loc, creator in grower_data:
            g, _ = Grower.objects.get_or_create(
                grower_code=code,
                defaults={'name': name, 'location': loc, 'created_by': creator, 'status': 'ACTIVE'},
            )
            growers[code] = g

        # ─── FIELDS ───────────────────────────────────────────────────
        field_data = [
            ('F-001', 'Almere Plot 1', growers['G-001'], bruges, 220, 2026, loamy, irr),
            ('F-002', 'North Polder', growers['G-003'], gronn, 310, 2026, sandy, drip),
            ('F-003', 'Polder West', growers['G-004'], almere, 450, 2026, loamy, irr),
            ('F-004', 'Flevo South', growers['G-005'], almere, 275, 2025, sandy, rain),
            ('F-005', "O'Sullivan Field A", growers['G-006'], cork, 180, 2026, clay, rain),
            ('F-006', 'Kerry Plot 1', growers['G-007'], cork, 200, 2026, peaty, rain),
            ('F-007', 'Ghent East', growers['G-008'], ghent, 260, 2026, loamy, drip),
            ('F-008', 'Bruges North', growers['G-002'], bruges, 195, 2026, sandy, irr),
            ('F-009', 'Ayr Highland', growers['G-009'], ayr, 320, 2025, peaty, rain),
            ('F-010', 'Norfolk Trial', growers['G-010'], norwich, 280, 2026, loamy, drip),
            ('F-011', 'Bavaria Field A', growers['G-011'], munich, 240, 2026, clay, irr),
        ]
        fields = {}
        for code, name, grower, loc, area, yr, soil, irrig in field_data:
            f, _ = Field.objects.get_or_create(
                field_code=code,
                defaults={
                    'name': name,
                    'grower': grower,
                    'location': loc,
                    'area_ha': area,
                    'crop_year': yr,
                    'soil_type': soil,
                    'irrigation_type': irrig,
                    'created_by': u,
                },
            )
            fields[code] = f

        # ─── FIELD VARIETIES ──────────────────────────────────────────
        fv_data = [
            ('F-001', 'AGR', 220, 2.3, 95.0, 50000, date(2026, 4, 1), date(2026, 7, 30)),
            ('F-002', 'BNT', 310, 2.0, 96.0, 70000, date(2026, 3, 20), date(2026, 7, 15)),
            ('F-003', 'FON', 450, 2.5, 94.5, 90000, date(2026, 4, 5), date(2026, 8, 5)),
            ('F-004', 'DES', 275, 2.1, 95.5, 55000, date(2025, 4, 1), date(2025, 8, 1)),
            ('F-005', 'ROO', 180, 1.8, 96.5, 42000, date(2026, 3, 15), date(2026, 7, 20)),
            ('F-006', 'MP', 200, 2.0, 95.8, 46000, date(2026, 4, 10), date(2026, 8, 10)),
            ('F-007', 'MRK', 260, 2.4, 94.0, 58000, date(2026, 4, 1), date(2026, 7, 25)),
            ('F-008', 'KE', 195, 2.2, 95.2, 45000, date(2026, 3, 25), date(2026, 7, 28)),
            ('F-009', 'VIV', 320, 1.9, 96.0, 68000, date(2025, 4, 5), date(2025, 8, 5)),
            ('F-010', 'LC', 280, 2.6, 93.8, 60000, date(2026, 4, 1), date(2026, 8, 1)),
            ('F-011', 'AGR', 240, 2.3, 95.0, 52000, date(2026, 4, 1), date(2026, 7, 30)),
        ]
        for fcode, vcode, area, seed, ware, sets, pd, ehd in fv_data:
            FieldVariety.objects.get_or_create(
                field=fields[fcode],
                variety=varieties[vcode],
                defaults={
                    'planted_area_ha': area,
                    'seed_percentage': seed,
                    'ware_percentage': ware,
                    'sets': sets,
                    'planting_date': pd,
                    'expected_harvest_date': ehd,
                },
            )

        # ─── ASSETS ───────────────────────────────────────────────────
        asset_data = [
            ('A-001', 'Harvester 001', harvester_t, growers['G-001'], fields['F-001'], 'HE-001', date(2026, 3, 1)),
            ('A-002', 'Harvester 002', harvester_t, growers['G-003'], fields['F-002'], 'HE-002', date(2026, 3, 5)),
            ('A-003', 'Tractor 001', tractor_t, growers['G-004'], fields['F-003'], 'TR-001', date(2026, 3, 10)),
            ('A-004', 'Sprayer 001', sprayer_t, growers['G-005'], fields['F-004'], 'SP-001', date(2025, 3, 1)),
            ('A-005', 'Harvester 003', harvester_t, growers['G-006'], fields['F-005'], 'HE-003', date(2026, 3, 15)),
            ('A-006', 'Tractor 002', tractor_t, growers['G-007'], fields['F-006'], 'TR-002', date(2026, 3, 20)),
            ('A-007', 'Harvester 004', harvester_t, growers['G-008'], fields['F-007'], 'HE-004', date(2026, 3, 12)),
            ('A-008', 'Sprayer 002', sprayer_t, growers['G-002'], fields['F-008'], 'SP-002', date(2026, 3, 8)),
            ('A-009', 'Tractor 003', tractor_t, growers['G-009'], fields['F-009'], 'TR-003', date(2025, 3, 5)),
            ('A-010', 'Harvester 005', harvester_t, growers['G-010'], fields['F-010'], 'HE-005', date(2026, 3, 18)),
            ('A-011', 'Harvester 006', harvester_t, growers['G-011'], fields['F-011'], 'HE-006', date(2026, 3, 22)),
        ]
        for code, name, atype, grower, field, hwid, ddate in asset_data:
            Asset.objects.get_or_create(
                asset_code=code,
                defaults={
                    'name': name,
                    'asset_type': atype,
                    'grower': grower,
                    'field': field,
                    'hardware_id': hwid,
                    'deployment_date': ddate,
                    'status': 'ACTIVE',
                    'created_by': u,
                },
            )

        # ─── HARVESTS & YIELDS ────────────────────────────────────────
        hvs = [
            (growers['G-001'], fields['F-001'], varieties['AGR'], date(2026, 7, 30), 220, 8800),
            (growers['G-003'], fields['F-002'], varieties['BNT'], date(2026, 7, 15), 310, 11780),
            (growers['G-004'], fields['F-003'], varieties['FON'], date(2026, 8, 5), 450, 19800),
            (growers['G-006'], fields['F-005'], varieties['ROO'], date(2026, 7, 20), 180, 6660),
            (growers['G-007'], fields['F-006'], varieties['MP'], date(2026, 8, 10), 200, 8200),
        ]
        for grower, field, variety, hdate, ha, tonnes in hvs:
            hv, _ = Harvest.objects.get_or_create(
                grower=grower,
                field=field,
                variety=variety,
                harvest_date=hdate,
                defaults={'harvested_area_ha': ha, 'total_yield_tonnes': tonnes},
            )
            Yield.objects.get_or_create(
                harvest=hv,
                field=field,
                variety=variety,
                measurement_date=hdate,
                defaults={'total_yield_tonnes': tonnes, 'yield_per_ha': round(tonnes / ha, 2)},
            )

        # ─── PRODUCTS, CUSTOMERS & SALES ORDER ────────────────────────
        Product.objects.get_or_create(
            product_code='P-001',
            defaults={'name': 'Agria Ware Potato', 'crop': potato, 'variety': varieties['AGR'], 'unit_price': 10.50},
        )
        Product.objects.get_or_create(
            product_code='P-002',
            defaults={'name': 'Bintje Ware Potato', 'crop': potato, 'variety': varieties['BNT'], 'unit_price': 9.75},
        )
        cust1, _ = Customer.objects.get_or_create(
            customer_code='C-001',
            defaults={'name': 'Example Food Distributor', 'customer_type': 'Wholesale', 'country': be, 'region': wf},
        )
        Customer.objects.get_or_create(
            customer_code='C-002',
            defaults={'name': 'EuroFarm Processors', 'customer_type': 'Processor', 'country': nl, 'region': fl},
        )
        SalesOrder.objects.get_or_create(
            order_number='SO-001',
            defaults={
                'grower': growers['G-001'],
                'customer': cust1,
                'sale_date': date(2026, 8, 5),
                'subtotal': 5250,
                'total_amount': 5250,
                'created_by': u,
            },
        )

        self.stdout.write(self.style.SUCCESS('Seed complete! Summary:'))
        self.stdout.write(f'  Countries:       {Country.objects.count()}')
        self.stdout.write(f'  Regions:         {Region.objects.count()}')
        self.stdout.write(f'  Locations:       {Location.objects.count()}')
        self.stdout.write(f'  Growers:         {Grower.objects.count()}')
        self.stdout.write(f'  Fields:          {Field.objects.count()}')
        self.stdout.write(f'  Varieties:       {Variety.objects.count()}')
        self.stdout.write(f'  Field Varieties: {FieldVariety.objects.count()}')
        self.stdout.write(f'  Assets:          {Asset.objects.count()}')
        self.stdout.write(f'  Harvests:        {Harvest.objects.count()}')
        self.stdout.write(f'  Yields:          {Yield.objects.count()}')
        self.stdout.write(f'  Customers:       {Customer.objects.count()}')
        self.stdout.write(f'  Orders:          {SalesOrder.objects.count()}')
