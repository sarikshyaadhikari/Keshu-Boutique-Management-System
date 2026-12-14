
from django.conf import settings
from django.core.validators import MinValueValidator
from django.db import models


# Update this when the wording in frontend/src/pages/Privacy.jsx changes.
PRIVACY_NOTICE_VERSION = "2026-12-13"


# =====================================
# PRODUCT MODEL
# =====================================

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


# =====================================
# SUPPLIER MODEL
# =====================================

class Supplier(models.Model):
    supplier_name = models.CharField(max_length=200)
    contact_person = models.CharField(max_length=150)
    email = models.EmailField(blank=True)
    phone = models.CharField(max_length=30)
    address = models.TextField(blank=True)
    products_supplied = models.TextField(
        blank=True,
        help_text="Optional description of products supplied."
    )
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.supplier_name


# =====================================
# PRIVACY CONSENT MODEL
# =====================================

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


# =====================================
# ORDER MODEL
# =====================================

class Order(models.Model):
    STATUS_CHOICES = [
        ('Pending', 'Pending'),
        ('Confirmed', 'Confirmed'),
        ('Processing', 'Processing'),
        ('Shipped', 'Shipped'),
        ('Delivered', 'Delivered'),
        ('Cancelled', 'Cancelled'),
    ]

    customer = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name='orders'
    )

    total_amount = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=0
    )

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='Pending'
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Order #{self.id} - {self.customer.username}"


# =====================================
# ORDER ITEM MODEL
# =====================================

class OrderItem(models.Model):
    order = models.ForeignKey(
        Order,
        on_delete=models.CASCADE,
        related_name='items'
    )

    product = models.ForeignKey(
        Product,
        on_delete=models.PROTECT,
        related_name='order_items'
    )

    quantity = models.PositiveIntegerField(default=1)

    price = models.DecimalField(
        max_digits=10,
        decimal_places=2
    )

    def __str__(self):
        return f"{self.product.name} x {self.quantity}"
