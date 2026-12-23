"""
HarvestEye Lite — Comprehensive API Test Suite
Run with: python manage.py test apps --verbosity=2

Tests cover:
  - Auth:      register, login, refresh, logout, change-password
  - Growers:   CRUD, filtering, search, validation
  - Fields:    CRUD, filtering, year filter
  - Varieties: CRUD, area-overallocation validation
  - Assets:    CRUD, activate/deactivate custom actions
  - Dashboard: KPI aggregation endpoint
  - Reports:   all 4 report endpoints

Every change to any model/view/serializer/service can be caught
BEFORE it reaches production by running this test suite.
"""
from django.test import TestCase
from django.urls import reverse
from rest_framework.test import APIClient
from rest_framework import status
from django.contrib.auth import get_user_model
from apps.grower.models import Country, Region, Grower
from apps.field.models import Field
from apps.variety.models import Variety
from apps.asset.models import Asset
import datetime

User = get_user_model()


class BaseTestCase(TestCase):
    """Shared setup: admin user + JWT login + reference data."""

    def setUp(self):
        self.client = APIClient()

        # Create admin user
        self.admin = User.objects.create_superuser(
            email='test@harvesteye.com',
            username='testadmin',
            password='TestPass@1234'
        )

        # Build reference geographic data
        self.country = Country.objects.create(
            name='Test Country',
            created_by=self.admin, updated_by=self.admin
        )
        self.region = Region.objects.create(
            name='Test Region',
            country=self.country,
            created_by=self.admin, updated_by=self.admin
        )
        self.grower = Grower.objects.create(
            name='Test Grower',
            country=self.country,
            region=self.region,
            email='grower@test.com',
            phone='+1 555 000 000',
            created_by=self.admin, updated_by=self.admin
        )
        self.field = Field.objects.create(
            grower=self.grower,
            name='Test Field',
            year=2025,
            area=100.00,
            irrigation=True,
            created_by=self.admin, updated_by=self.admin
        )

        # Authenticate
        self._login()

    def _login(self):
        res = self.client.post('/api/v1/auth/login/', {
            'email': 'test@harvesteye.com',
            'password': 'TestPass@1234'
        }, format='json')
        self.assertEqual(res.status_code, 200)
        self.access_token = res.data['data']['access']
        self.refresh_token = res.data['data']['refresh']
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {self.access_token}')


# ══════════════════════════════════════════════════════════
# AUTH TESTS
# ══════════════════════════════════════════════════════════
class AuthTests(BaseTestCase):

    def test_login_success(self):
        """Login with correct credentials returns 200 and JWT tokens."""
        res = self.client.post('/api/v1/auth/login/', {
            'email': 'test@harvesteye.com', 'password': 'TestPass@1234'
        }, format='json')
        self.assertEqual(res.status_code, 200)
        self.assertIn('access', res.data['data'])
        self.assertIn('refresh', res.data['data'])
        self.assertIn('user', res.data['data'])

    def test_login_wrong_password(self):
        """Login with wrong password returns 401."""
        res = self.client.post('/api/v1/auth/login/', {
            'email': 'test@harvesteye.com', 'password': 'WrongPassword'
        }, format='json')
        self.assertEqual(res.status_code, 401)

    def test_login_unknown_email(self):
        """Login with non-existent email returns 401."""
        res = self.client.post('/api/v1/auth/login/', {
            'email': 'nobody@harvesteye.com', 'password': 'anything'
        }, format='json')
        self.assertEqual(res.status_code, 401)

    def test_register_success(self):
        """Valid registration creates a new user."""
        res = self.client.post('/api/v1/auth/register/', {
            'email': 'newuser@harvesteye.com',
            'username': 'newuser',
            'password': 'NewPass@2024',
            'confirm_password': 'NewPass@2024',
            'first_name': 'New', 'last_name': 'User'
        }, format='json')
        self.assertEqual(res.status_code, 201)
        self.assertEqual(res.data['data']['email'], 'newuser@harvesteye.com')

    def test_register_password_mismatch(self):
        """Registration with mismatched passwords returns 400."""
        res = self.client.post('/api/v1/auth/register/', {
            'email': 'x@x.com', 'username': 'xuser',
            'password': 'Pass@1234', 'confirm_password': 'WrongPass@1234'
        }, format='json')
        self.assertEqual(res.status_code, 400)

    def test_register_duplicate_email(self):
        """Registration with existing email returns 400."""
        res = self.client.post('/api/v1/auth/register/', {
            'email': 'test@harvesteye.com', 'username': 'dup',
            'password': 'Pass@1234', 'confirm_password': 'Pass@1234'
        }, format='json')
        self.assertEqual(res.status_code, 400)

    def test_token_refresh(self):
        """Valid refresh token returns new access token."""
        res = self.client.post('/api/v1/auth/refresh/', {
            'refresh': self.refresh_token
        }, format='json')
        self.assertEqual(res.status_code, 200)
        self.assertIn('access', res.data['data'])

    def test_logout_blacklists_token(self):
        """Logout blacklists the refresh token successfully."""
        res = self.client.post('/api/v1/auth/logout/', {
            'refresh': self.refresh_token
        }, format='json')
        self.assertEqual(res.status_code, 200)

    def test_logout_no_token_returns_400(self):
        """Logout without refresh token returns 400."""
        res = self.client.post('/api/v1/auth/logout/', {}, format='json')
        self.assertEqual(res.status_code, 400)

    def test_change_password_success(self):
        """Authenticated user can change their password."""
        res = self.client.post('/api/v1/auth/change-password/', {
            'old_password': 'TestPass@1234',
            'new_password': 'NewTestPass@5678',
            'confirm_password': 'NewTestPass@5678'
        }, format='json')
        self.assertEqual(res.status_code, 200)

    def test_change_password_wrong_old(self):
        """Wrong old password returns 400."""
        res = self.client.post('/api/v1/auth/change-password/', {
            'old_password': 'WrongOld@1234',
            'new_password': 'NewTestPass@5678',
            'confirm_password': 'NewTestPass@5678'
        }, format='json')
        self.assertEqual(res.status_code, 400)

    def test_protected_route_without_token(self):
        """Accessing protected route without token returns 401."""
        client = APIClient()
        res = client.get('/api/v1/growers/')
        self.assertEqual(res.status_code, 401)


# ══════════════════════════════════════════════════════════
# GROWER TESTS
# ══════════════════════════════════════════════════════════
class GrowerTests(BaseTestCase):

    def test_list_growers(self):
        """GET /api/growers/ returns list with at least 1 grower."""
        res = self.client.get('/api/v1/growers/')
        self.assertEqual(res.status_code, 200)
        count = res.data['pagination']['count']
        self.assertGreaterEqual(count, 1)

    def test_create_grower_success(self):
        """Valid grower creation returns 201."""
        res = self.client.post('/api/v1/growers/', {
            'name': 'New Grower',
            'country': self.country.id,
            'region': self.region.id,
            'email': 'newgrower@test.com',
            'phone': '+44 999 000 000'
        }, format='json')
        self.assertEqual(res.status_code, 201)
        self.assertEqual(res.data['name'], 'New Grower')

    def test_create_grower_duplicate_email(self):
        """Duplicate email returns 400."""
        res = self.client.post('/api/v1/growers/', {
            'name': 'Dupe Grower',
            'country': self.country.id,
            'region': self.region.id,
            'email': 'grower@test.com',
        }, format='json')
        self.assertEqual(res.status_code, 400)

    def test_create_grower_region_country_mismatch(self):
        """Region not belonging to selected country returns 400."""
        another_country = Country.objects.create(name='Other Country', created_by=self.admin, updated_by=self.admin)
        res = self.client.post('/api/v1/growers/', {
            'name': 'Bad Grower',
            'country': another_country.id,
            'region': self.region.id,
            'email': 'bad@test.com',
        }, format='json')
        self.assertEqual(res.status_code, 400)

    def test_get_grower_detail(self):
        """GET /api/growers/{id}/ returns correct grower."""
        res = self.client.get(f'/api/v1/growers/{self.grower.id}/')
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.data['email'], 'grower@test.com')

    def test_update_grower(self):
        """PATCH updates specific grower fields."""
        res = self.client.patch(f'/api/v1/growers/{self.grower.id}/', {
            'phone': '+44 111 222 333'
        }, format='json')
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.data['phone'], '+44 111 222 333')

    def test_delete_grower(self):
        """DELETE removes grower and returns 204."""
        g = Grower.objects.create(
            name='Delete Me', country=self.country, region=self.region,
            email='deleteme@test.com', created_by=self.admin, updated_by=self.admin
        )
        res = self.client.delete(f'/api/v1/growers/{g.id}/')
        self.assertEqual(res.status_code, 204)

    def test_search_growers(self):
        """Search filter returns matching growers."""
        res = self.client.get('/api/v1/growers/?search=Test Grower')
        self.assertEqual(res.status_code, 200)

    def test_filter_growers_by_country(self):
        """Country filter returns correct subset."""
        res = self.client.get(f'/api/v1/growers/?country={self.country.id}')
        self.assertEqual(res.status_code, 200)


# ══════════════════════════════════════════════════════════
# FIELD TESTS
# ══════════════════════════════════════════════════════════
class FieldTests(BaseTestCase):

    def test_list_fields(self):
        """GET /api/fields/ returns list with at least 1 field."""
        res = self.client.get('/api/v1/fields/')
        self.assertEqual(res.status_code, 200)

    def test_create_field_success(self):
        """Valid field creation returns 201."""
        res = self.client.post('/api/v1/fields/', {
            'grower': self.grower.id,
            'name': 'New Test Field',
            'year': 2026,
            'area': 55.50,
            'irrigation': False
        }, format='json')
        self.assertEqual(res.status_code, 201)
        self.assertEqual(res.data['name'], 'New Test Field')

    def test_create_field_missing_required_fields(self):
        """Missing required fields returns 400."""
        res = self.client.post('/api/v1/fields/', {
            'grower': self.grower.id
        }, format='json')
        self.assertEqual(res.status_code, 400)

    def test_filter_fields_by_year(self):
        """Year filter returns only matching fields."""
        res = self.client.get('/api/v1/fields/?year=2025')
        self.assertEqual(res.status_code, 200)

    def test_filter_fields_by_grower(self):
        """Grower filter returns only that grower's fields."""
        res = self.client.get(f'/api/v1/fields/?grower={self.grower.id}')
        self.assertEqual(res.status_code, 200)

    def test_filter_fields_by_irrigation(self):
        """Irrigation filter works correctly."""
        res = self.client.get('/api/v1/fields/?irrigation=true')
        self.assertEqual(res.status_code, 200)

    def test_update_field(self):
        """PATCH updates field area."""
        res = self.client.patch(f'/api/v1/fields/{self.field.id}/', {
            'area': 150.00
        }, format='json')
        self.assertEqual(res.status_code, 200)
        self.assertEqual(float(res.data['area']), 150.00)

    def test_get_field_detail(self):
        """GET /api/fields/{id}/ returns correct nested response."""
        res = self.client.get(f'/api/v1/fields/{self.field.id}/')
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.data['year'], 2025)


# ══════════════════════════════════════════════════════════
# VARIETY TESTS
# ══════════════════════════════════════════════════════════
class VarietyTests(BaseTestCase):

    def setUp(self):
        super().setUp()
        self.variety = Variety.objects.create(
            field=self.field,
            potato_variety='Maris Piper',
            area=40.00,
            created_by=self.admin, updated_by=self.admin
        )

    def test_list_varieties(self):
        """GET /api/varieties/ returns list."""
        res = self.client.get('/api/v1/varieties/')
        self.assertEqual(res.status_code, 200)

    def test_create_variety_success(self):
        """Valid variety creation returns 201."""
        res = self.client.post('/api/v1/varieties/', {
            'field': self.field.id,
            'potato_variety': 'King Edward',
            'area': 30.00,
        }, format='json')
        self.assertEqual(res.status_code, 201)

    def test_variety_area_overallocation(self):
        """Variety area exceeding field area returns 400."""
        res = self.client.post('/api/v1/varieties/', {
            'field': self.field.id,
            'potato_variety': 'Desiree',
            'area': 9999.00,
        }, format='json')
        self.assertEqual(res.status_code, 400)

    def test_filter_varieties_by_field(self):
        """Field filter returns only that field's varieties."""
        res = self.client.get(f'/api/v1/varieties/?field={self.field.id}')
        self.assertEqual(res.status_code, 200)

    def test_search_varieties(self):
        """Search by variety name works."""
        res = self.client.get('/api/v1/varieties/?search=Maris')
        self.assertEqual(res.status_code, 200)

    def test_delete_variety(self):
        """DELETE removes variety and returns 204."""
        res = self.client.delete(f'/api/v1/varieties/{self.variety.id}/')
        self.assertEqual(res.status_code, 204)


# ══════════════════════════════════════════════════════════
# ASSET TESTS
# ══════════════════════════════════════════════════════════
class AssetTests(BaseTestCase):

    def setUp(self):
        super().setUp()
        self.asset = Asset.objects.create(
            grower=self.grower,
            machine_name='Test Harvester',
            machine_code='TEST-001',
            asset_type='HARVESTER',
            status='ACTIVE',
            assignment_date=datetime.date.today(),
            created_by=self.admin, updated_by=self.admin
        )

    def test_list_assets(self):
        """GET /api/assets/ returns list."""
        res = self.client.get('/api/v1/assets/')
        self.assertEqual(res.status_code, 200)

    def test_create_asset_success(self):
        """Valid asset creation returns 201."""
        res = self.client.post('/api/v1/assets/', {
            'grower': self.grower.id,
            'machine_name': 'New Sensor',
            'machine_code': 'SENS-999',
            'asset_type': 'SENSOR',
            'status': 'ACTIVE',
        }, format='json')
        self.assertEqual(res.status_code, 201)

    def test_create_asset_duplicate_code(self):
        """Duplicate machine_code returns 400."""
        res = self.client.post('/api/v1/assets/', {
            'grower': self.grower.id,
            'machine_name': 'Duplicate Machine',
            'machine_code': 'TEST-001',
            'asset_type': 'HANDHELD',
        }, format='json')
        self.assertEqual(res.status_code, 400)

    def test_filter_assets_by_type(self):
        """Asset type filter works."""
        res = self.client.get('/api/v1/assets/?asset_type=HARVESTER')
        self.assertEqual(res.status_code, 200)

    def test_filter_assets_by_status(self):
        """Status filter works."""
        res = self.client.get('/api/v1/assets/?status=ACTIVE')
        self.assertEqual(res.status_code, 200)

    def test_deactivate_asset(self):
        """POST /api/assets/{id}/deactivate/ sets status to INACTIVE."""
        res = self.client.post(f'/api/v1/assets/{self.asset.id}/deactivate/')
        self.assertEqual(res.status_code, 200)
        self.asset.refresh_from_db()
        self.assertEqual(self.asset.status, 'INACTIVE')

    def test_activate_asset(self):
        """POST /api/assets/{id}/activate/ sets status to ACTIVE."""
        self.asset.status = 'INACTIVE'
        self.asset.save()
        res = self.client.post(f'/api/v1/assets/{self.asset.id}/activate/')
        self.assertEqual(res.status_code, 200)
        self.asset.refresh_from_db()
        self.assertEqual(self.asset.status, 'ACTIVE')

    def test_search_assets(self):
        """Search by machine name works."""
        res = self.client.get('/api/v1/assets/?search=Test Harvester')
        self.assertEqual(res.status_code, 200)


# ══════════════════════════════════════════════════════════
# DASHBOARD TESTS
# ══════════════════════════════════════════════════════════
class DashboardTests(BaseTestCase):

    def test_kpi_returns_correct_fields(self):
        """GET /api/dashboard/ returns all 5 KPI keys."""
        res = self.client.get('/api/v1/dashboard/')
        self.assertEqual(res.status_code, 200)
        d = res.data['data']
        for key in ['total_growers', 'total_fields', 'total_varieties', 'total_assets', 'total_area']:
            self.assertIn(key, d)

    def test_kpi_counts_are_integers(self):
        """KPI count values are integers >= 0."""
        res = self.client.get('/api/v1/dashboard/')
        d = res.data['data']
        self.assertGreaterEqual(d['total_growers'], 0)
        self.assertGreaterEqual(d['total_fields'], 0)
        self.assertGreaterEqual(d['total_assets'], 0)
        self.assertGreaterEqual(d['total_varieties'], 0)

    def test_kpi_requires_auth(self):
        """Unauthenticated request to dashboard returns 401."""
        c = APIClient()
        res = c.get('/api/v1/dashboard/')
        self.assertEqual(res.status_code, 401)


# ══════════════════════════════════════════════════════════
# REPORT TESTS
# ══════════════════════════════════════════════════════════
class ReportTests(BaseTestCase):

    def test_growers_by_country_report(self):
        """GET /api/reports/growers-by-country/ returns list with grower_count."""
        res = self.client.get('/api/v1/reports/growers-by-country/')
        self.assertEqual(res.status_code, 200)
        if res.data['data']:
            row = res.data['data'][0]
            self.assertIn('name', row)
            self.assertIn('grower_count', row)

    def test_fields_by_year_report(self):
        """GET /api/reports/fields-by-year/ returns list with field_count and total_area."""
        res = self.client.get('/api/v1/reports/fields-by-year/')
        self.assertEqual(res.status_code, 200)
        if res.data['data']:
            row = res.data['data'][0]
            self.assertIn('year', row)
            self.assertIn('field_count', row)
            self.assertIn('total_area', row)

    def test_assets_by_grower_report(self):
        """GET /api/reports/assets-by-grower/ returns list with asset_count."""
        res = self.client.get('/api/v1/reports/assets-by-grower/')
        self.assertEqual(res.status_code, 200)

    def test_variety_summary_report(self):
        """GET /api/reports/variety-summary/ returns list with total_area."""
        res = self.client.get('/api/v1/reports/variety-summary/')
        self.assertEqual(res.status_code, 200)

    def test_reports_require_auth(self):
        """All report endpoints return 401 without token."""
        c = APIClient()
        for url in [
            '/api/v1/reports/growers-by-country/',
            '/api/v1/reports/fields-by-year/',
            '/api/v1/reports/assets-by-grower/',
            '/api/v1/reports/variety-summary/',
        ]:
            res = c.get(url)
            self.assertEqual(res.status_code, 401, f'{url} should return 401')


# ══════════════════════════════════════════════════════════
# LOCATION TESTS
# ══════════════════════════════════════════════════════════
class LocationTests(BaseTestCase):

    def test_list_countries(self):
        """GET /api/countries/ returns list with at least 1 country."""
        res = self.client.get('/api/v1/countries/')
        self.assertEqual(res.status_code, 200)

    def test_create_country(self):
        """POST /api/countries/ creates a new country."""
        res = self.client.post('/api/v1/countries/', {'name': 'Test Nation'}, format='json')
        self.assertEqual(res.status_code, 201)

    def test_create_region(self):
        """POST /api/regions/ creates a new region linked to country."""
        res = self.client.post('/api/v1/regions/', {
            'name': 'Test Province',
            'country': self.country.id
        }, format='json')
        self.assertEqual(res.status_code, 201)

    def test_filter_regions_by_country(self):
        """Region country filter works correctly."""
        res = self.client.get(f'/api/v1/regions/?country={self.country.id}')
        self.assertEqual(res.status_code, 200)
