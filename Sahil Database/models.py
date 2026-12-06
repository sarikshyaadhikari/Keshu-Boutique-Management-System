"""
Keshu Boutique - Iteration 1 data model (Database development).
Place in your Django app (e.g. inventory/models.py), then run:
    python manage.py makemigrations inventory
    python manage.py migrate
Matches the ERD in the System Design Report (section 4).
"""
from django.db import models
from django.core.validators import MinValueValidator


class Category(models.Model):
    name = models.CharField(max_length=100, unique=True)

    class Meta:
        verbose_name_plural = "categories"
        ordering = ["name"]

    def __str__(self):
        return self.name


class Supplier(models.Model):
    name = models.CharField(max_length=150)
    contact_person = models.CharField(max_length=100, blank=True)
    phone = models.CharField(max_length=30, blank=True)
    email = models.EmailField(blank=True)
    address = models.CharField(max_length=255, blank=True)

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return self.name


class Size(models.Model):
    """Lookup table so sizes are entered one consistent way (S, M, L...)."""
    name = models.CharField(max_length=20, unique=True)

    def __str__(self):
        return self.name


class Colour(models.Model):
    """Lookup table so colours are entered one consistent way."""
    name = models.CharField(max_length=50, unique=True)

    def __str__(self):
        return self.name


class Product(models.Model):
    """Details common to an item. Size/colour stock lives in ProductVariant."""
    name = models.CharField(max_length=150)
    description = models.TextField(blank=True)
    price = models.DecimalField(
        max_digits=10, decimal_places=2, validators=[MinValueValidator(0)]
    )
    image = models.ImageField(upload_to="products/", blank=True, null=True)
    category = models.ForeignKey(
        Category, on_delete=models.PROTECT, related_name="products"
    )
    supplier = models.ForeignKey(
        Supplier, on_delete=models.SET_NULL, null=True, blank=True,
        related_name="products",
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return self.name


class ProductVariant(models.Model):
    """One specific size + colour combination of a product."""
    product = models.ForeignKey(
        Product, on_delete=models.CASCADE, related_name="variants"
    )
    size = models.ForeignKey(Size, on_delete=models.PROTECT)
    colour = models.ForeignKey(Colour, on_delete=models.PROTECT)
    sku = models.CharField(max_length=50, unique=True)

    class Meta:
        # the same product cannot have the same size/colour twice
        constraints = [
            models.UniqueConstraint(
                fields=["product", "size", "colour"], name="uniq_product_size_colour"
            )
        ]

    def __str__(self):
        return f"{self.product.name} - {self.size} / {self.colour}"


class Inventory(models.Model):
    """Stock record: exactly one per variant (1:1)."""
    variant = models.OneToOneField(
        ProductVariant, on_delete=models.CASCADE, related_name="inventory"
    )
    quantity = models.PositiveIntegerField(default=0)
    reorder_level = models.PositiveIntegerField(default=5)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name_plural = "inventory"

    @property
    def is_low_stock(self):
        return self.quantity <= self.reorder_level

    def __str__(self):
        return f"{self.variant} : {self.quantity}"
