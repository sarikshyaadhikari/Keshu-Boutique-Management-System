
from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    # Django admin
    path("admin/", admin.site.urls),

    # Inventory application APIs
    path("api/", include("inventory.urls")),
]
