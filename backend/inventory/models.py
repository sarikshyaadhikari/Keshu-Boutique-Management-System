
from django.conf import settings
from django.core.validators import MinValueValidator
from django.db import models


# Update this when the wording in frontend/src/pages/Privacy.jsx changes.
PRIVACY_NOTICE_VERSION = "2026-12-13"


class Product(models.Model):
    CATEGORY_CHOICES = [
        ('Traditional Wear', 'Traditional Wear'),
        ('Sarees', 'Sarees'),
        ('Festival Wear', 'Festival Wear'),
        ('Accessories', 'Accessories'),
        ('Modern Wear', 'Modern Wear'),
    ]

    name = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    category = models.CharField(
        max_length=100,
        choices=CATEGORY_CHOICES
    )
    price = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        validators=[MinValueValidator(0, message="Price cannot be negative.")],
    )
    stock_quantity = models.PositiveIntegerField(default=0)
    size = models.CharField(max_length=50, blank=True)
    colour = models.CharField(max_length=50, blank=True)
    image = models.URLField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.name


class PrivacyConsent(models.Model):
    """Records when a customer agreed to the privacy notice, and which version."""

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='privacy_consent',
    )
    notice_version = models.CharField(max_length=20)
    agreed_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.user} agreed to version {self.notice_version}"
