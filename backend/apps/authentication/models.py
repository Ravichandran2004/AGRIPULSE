from django.db import models
from django.contrib.auth.models import AbstractBaseUser, BaseUserManager, PermissionsMixin

class UserManager(BaseUserManager):
    def create_user(self, email, username, password=None, **extra_fields):
        if not email:
            raise ValueError("The Email field must be set")
        if not username:
            raise ValueError("The Username field must be set")
        
        email = self.normalize_email(email)
        user = self.model(email=email, username=username, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email, username, password=None, **extra_fields):
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        extra_fields.setdefault('is_active', True)
        extra_fields.setdefault('role', 'ADMIN')

        if extra_fields.get('is_staff') is not True:
            raise ValueError('Superuser must have is_staff=True.')
        if extra_fields.get('is_superuser') is not True:
            raise ValueError('Superuser must have is_superuser=True.')

        return self.create_user(email, username, password, **extra_fields)

class User(AbstractBaseUser, PermissionsMixin):
    """
    Custom user model where authentication occurs via email rather than username,
    and supports role groups and standard Django configurations.
    """
    email = models.EmailField(unique=True, max_length=255, verbose_name="Email Address")
    username = models.CharField(unique=True, max_length=150, verbose_name="Username")
    first_name = models.CharField(max_length=150, blank=True, verbose_name="First Name")
    last_name = models.CharField(max_length=150, blank=True, verbose_name="Last Name")
    
    ROLE_CHOICES = (
        ('ADMIN', 'Admin'),
        ('MANAGER', 'Manager'),
        ('VIEWER', 'Viewer'),
    )
    role = models.CharField(
        max_length=10,
        choices=ROLE_CHOICES,
        default='VIEWER',
        verbose_name="Role"
    )
    
    is_active = models.BooleanField(default=True, verbose_name="Is Active")
    is_staff = models.BooleanField(default=False, verbose_name="Is Staff")
    
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="Created At")
    updated_at = models.DateTimeField(auto_now=True, verbose_name="Updated At")
    
    objects = UserManager()

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['username']

    class Meta:
        db_table = 'users'
        verbose_name = 'user'
        verbose_name_plural = 'users'

    def __str__(self):
        return f"{self.email} ({self.username})"


class UserPreference(models.Model):
    """
    Stores customizable application settings and profile configurations for a user.
    """
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='preferences')
    phone_number = models.CharField(max_length=30, blank=True, default='')
    department = models.CharField(max_length=100, blank=True, default='Agricultural Operations')
    job_title = models.CharField(max_length=100, blank=True, default='Administrator')
    timezone = models.CharField(max_length=50, default='UTC+01:00 (Europe/Brussels)')
    default_unit = models.CharField(max_length=10, default='ha')  # 'ha' or 'ac'
    date_format = models.CharField(max_length=20, default='YYYY-MM-DD')
    auto_refresh = models.IntegerField(default=0)  # in seconds: 0=manual, 30=30s, 60=60s, 300=5m
    email_notifications = models.BooleanField(default=True)
    yield_alerts = models.BooleanField(default=True)
    security_alerts = models.BooleanField(default=True)
    theme = models.CharField(max_length=20, default='dark')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'user_preferences'
        verbose_name = 'user preference'
        verbose_name_plural = 'user preferences'

    def __str__(self):
        return f"Preferences for {self.user.email}"
