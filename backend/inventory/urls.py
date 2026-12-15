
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
    ReportsAnalyticsAPIView,
    staff_login,
    staff_logout,
)

from .admin_order_views import (
    AdminOrderListAPIView,
    AdminOrderStatusUpdateAPIView,
)


urlpatterns = [
    # Product Management
    path("products/", ProductListCreateAPIView.as_view(), name="product-list-create"),
    path("products/<int:pk>/", ProductDetailAPIView.as_view(), name="product-detail"),

    # Inventory Management
    path("inventory/", InventoryDashboardAPIView.as_view(), name="inventory-dashboard"),
    path("inventory/<int:pk>/stock/", InventoryStockUpdateAPIView.as_view(), name="inventory-stock-update"),

    # Supplier Management
    path("suppliers/", SupplierListCreateAPIView.as_view(), name="supplier-list-create"),
    path("suppliers/<int:pk>/", SupplierDetailAPIView.as_view(), name="supplier-detail"),
    path("suppliers/<int:pk>/status/", SupplierStatusAPIView.as_view(), name="supplier-status-update"),

    # Customer Management
    path("customers/", CustomerListAPIView.as_view(), name="customer-list"),
    path("customers/<int:pk>/status/", CustomerAccountStatusAPIView.as_view(), name="customer-status-update"),

    # Customer Authentication
    path("register/", CustomerRegisterAPIView.as_view(), name="customer-register"),
    path("login/", CustomerLoginAPIView.as_view(), name="customer-login"),
    path("logout/", CustomerLogoutAPIView.as_view(), name="customer-logout"),

    # Staff Authentication
    path("staff/login/", staff_login, name="staff-login"),
    path("staff/logout/", staff_logout, name="staff-logout"),

    # Customer Orders
    path("orders/", CustomerOrderAPIView.as_view(), name="customer-orders"),
    path("orders/<int:pk>/", CustomerOrderDetailAPIView.as_view(), name="customer-order-detail"),

    # Administrator Order Management
    path("admin/orders/", AdminOrderListAPIView.as_view(), name="admin-order-list"),
    path("admin/orders/<int:pk>/status/", AdminOrderStatusUpdateAPIView.as_view(), name="admin-order-status-update"),

    # Reports and Analytics
    path("reports/", ReportsAnalyticsAPIView.as_view(), name="reports-analytics"),
]
