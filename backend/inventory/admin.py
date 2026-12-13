from django.contrib import admin
from .models import PrivacyConsent, Product


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = (
        'name',
        'category',
        'price',
        'stock_quantity',
        'size',
        'colour',
        'created_at',
    )

    list_filter = ('category',)
    search_fields = ('name', 'category')
    ordering = ('name',)


@admin.register(PrivacyConsent)
class PrivacyConsentAdmin(admin.ModelAdmin):
    """Consent is recorded at registration, so staff can only view it."""

    list_display = ('user', 'notice_version', 'agreed_at')
    search_fields = ('user__username', 'user__email')
    ordering = ('-agreed_at',)

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False
