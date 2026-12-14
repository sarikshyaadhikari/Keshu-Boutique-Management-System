
from django.urls import path

from .views import (
    ProductListCreateAPIView,
    ProductDetailAPIView,
    InventoryDashboardAPIView,
    InventoryStockUpdateAPIView,
    SupplierListCreateAPIView,
    SupplierDetailAPIView,
    SupplierStatusAPIView,
    CustomerListAPIView,
    CustomerAccountStatusAPIView,
    CustomerRegisterAPIView,
    CustomerLoginAPIView,
    CustomerLogoutAPIView,
    CustomerOrderAPIView,
    CustomerOrderDetailAPIView,
    staff_login,
    staff_logout,
)


urlpatterns = [
    # Product APIs
    path("products/", ProductListCreateAPIView.as_view(), name="product-list-create"),
    path("products/<int:pk>/", ProductDetailAPIView.as_view(), name="product-detail"),

    # Inventory APIs
    path("inventory/", InventoryDashboardAPIView.as_view(), name="inventory-dashboard"),
    path("inventory/<int:pk>/stock/", InventoryStockUpdateAPIView.as_view(), name="inventory-stock-update"),

    # Supplier Management APIs
    path("suppliers/", SupplierListCreateAPIView.as_view(), name="supplier-list-create"),
    path("suppliers/<int:pk>/", SupplierDetailAPIView.as_view(), name="supplier-detail"),
    path("suppliers/<int:pk>/status/", SupplierStatusAPIView.as_view(), name="supplier-status-update"),

    # Customer Management APIs
    path("customers/", CustomerListAPIView.as_view(), name="customer-list"),
    path("customers/<int:pk>/status/", CustomerAccountStatusAPIView.as_view(), name="customer-status-update"),

    # Customer Authentication APIs
    path("register/", CustomerRegisterAPIView.as_view(), name="customer-register"),
    path("login/", CustomerLoginAPIView.as_view(), name="customer-login"),
    path("logout/", CustomerLogoutAPIView.as_view(), name="customer-logout"),

    # Staff APIs
    path("staff/login/", staff_login, name="staff-login"),
    path("staff/logout/", staff_logout, name="staff-logout"),

    # Customer Order APIs
    path("orders/", CustomerOrderAPIView.as_view(), name="customer-orders"),
    path("orders/<int:pk>/", CustomerOrderDetailAPIView.as_view(), name="customer-order-detail"),
]
