from django.urls import path

from .views import (
    ProductListCreateAPIView,
    ProductDetailAPIView,
    staff_login,
    staff_logout,
)

urlpatterns = [

    # Display and create products.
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

    # Staff login API.
    path("staff/login/", staff_login, name="staff-login"),

    # Staff logout API.
    path("staff/logout/", staff_logout, name="staff-logout"),
]