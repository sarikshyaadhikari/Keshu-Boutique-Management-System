
from django.urls import path

from .views import (
    ProductListCreateAPIView,
    ProductDetailAPIView,
    CustomerRegisterAPIView,
    CustomerLoginAPIView,
    CustomerLogoutAPIView,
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
]
