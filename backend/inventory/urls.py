from django.urls import path

from .views import (
    ProductListCreateAPIView,
    ProductDetailAPIView,
    CustomerRegisterAPIView,
    CustomerLoginAPIView,
    CustomerLogoutAPIView,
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

    # View, update and delete products.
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

    # Staff login API.
    path("staff/login/", staff_login, name="staff-login"),

    # Staff logout API.
    path("staff/logout/", staff_logout, name="staff-logout"),
]
