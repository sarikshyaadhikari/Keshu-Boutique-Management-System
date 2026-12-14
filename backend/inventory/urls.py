
from django.urls import path

from .views import (
    ProductListCreateAPIView,
    ProductDetailAPIView,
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
    path(
        "products/",
        ProductListCreateAPIView.as_view(),
        name="product-list-create",
    ),

    path(
        "products/<int:pk>/",
        ProductDetailAPIView.as_view(),
        name="product-detail",
    ),

    # Customer registration
    path(
        "register/",
        CustomerRegisterAPIView.as_view(),
        name="customer-register",
    ),

    # Customer login
    path(
        "login/",
        CustomerLoginAPIView.as_view(),
        name="customer-login",
    ),

    # Customer logout
    path(
        "logout/",
        CustomerLogoutAPIView.as_view(),
        name="customer-logout",
    ),

    # Staff login and logout
    path("staff/login/", staff_login, name="staff-login"),
    path("staff/logout/", staff_logout, name="staff-logout"),

    # Customer order APIs
    path(
        "orders/",
        CustomerOrderAPIView.as_view(),
        name="customer-orders",
    ),
    path(
        "orders/<int:pk>/",
        CustomerOrderDetailAPIView.as_view(),
        name="customer-order-detail",
    ),
]
