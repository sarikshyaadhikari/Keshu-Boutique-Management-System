
from django.contrib.auth import authenticate, get_user_model
from django.db import transaction
from datetime import timedelta

from django.db.models import Q, Count, Sum
from django.db.models.functions import TruncMonth
from django.utils import timezone

from rest_framework import generics, status
from rest_framework.authentication import TokenAuthentication
from rest_framework.authtoken.models import Token
from rest_framework.decorators import (
    api_view,
    authentication_classes,
    permission_classes,
)
from rest_framework.permissions import AllowAny, IsAdminUser, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Product, Supplier, Order, OrderItem
from .permissions import IsStaffOrReadOnly
from .serializers import (
    ProductSerializer,
    SupplierSerializer,
    RegisterSerializer,
    OrderSerializer,
)


User = get_user_model()


# =====================================
# PRODUCT APIs
# =====================================

class ProductListCreateAPIView(generics.ListCreateAPIView):
    queryset = Product.objects.all().order_by("-created_at")
    serializer_class = ProductSerializer
    permission_classes = [IsStaffOrReadOnly]


class ProductDetailAPIView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Product.objects.all()
    serializer_class = ProductSerializer
    permission_classes = [IsStaffOrReadOnly]


# =====================================
# INVENTORY MANAGEMENT APIs
# =====================================

class InventoryDashboardAPIView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        products = Product.objects.all().order_by("name")
        low_stock = products.filter(
            stock_quantity__gt=0,
            stock_quantity__lte=5
        )
        out_of_stock = products.filter(stock_quantity=0)

        return Response({
            "summary": {
                "total_products": products.count(),
                "low_stock_count": low_stock.count(),
                "out_of_stock_count": out_of_stock.count(),
                "total_stock_units": sum(
                    product.stock_quantity for product in products
                ),
            },
            "products": ProductSerializer(products, many=True).data,
        })


class InventoryStockUpdateAPIView(APIView):
    permission_classes = [IsAdminUser]

    def patch(self, request, pk):
        try:
            product = Product.objects.get(pk=pk)
        except Product.DoesNotExist:
            return Response(
                {"error": "Product not found."},
                status=status.HTTP_404_NOT_FOUND,
            )

        quantity = request.data.get("stock_quantity")

        if type(quantity) is not int or quantity < 0:
            return Response(
                {"error": "Enter a valid non-negative whole number."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        product.stock_quantity = quantity
        product.save(update_fields=["stock_quantity", "updated_at"])

        return Response({
            "message": "Stock updated successfully.",
            "product": ProductSerializer(product).data,
        })


# =====================================
# SUPPLIER MANAGEMENT APIs
# =====================================

class SupplierListCreateAPIView(generics.ListCreateAPIView):
    """
    Displays suppliers and allows administrators
    to add new suppliers.
    """

    serializer_class = SupplierSerializer
    permission_classes = [IsAdminUser]

    def get_queryset(self):
        suppliers = Supplier.objects.all().order_by("-created_at")

        search_query = self.request.query_params.get(
            "search", ""
        ).strip()

        if search_query:
            suppliers = suppliers.filter(
                Q(supplier_name__icontains=search_query)
                | Q(contact_person__icontains=search_query)
                | Q(email__icontains=search_query)
                | Q(phone__icontains=search_query)
                | Q(products_supplied__icontains=search_query)
            )

        return suppliers


class SupplierDetailAPIView(generics.RetrieveUpdateDestroyAPIView):
    """
    Retrieves, edits or deletes an individual supplier.
    """

    queryset = Supplier.objects.all()
    serializer_class = SupplierSerializer
    permission_classes = [IsAdminUser]


class SupplierStatusAPIView(APIView):
    """
    Allows administrators to activate or deactivate
    a supplier without deleting the supplier record.
    """

    permission_classes = [IsAdminUser]

    def patch(self, request, pk):
        try:
            supplier = Supplier.objects.get(pk=pk)
        except Supplier.DoesNotExist:
            return Response(
                {"error": "Supplier not found."},
                status=status.HTTP_404_NOT_FOUND,
            )

        is_active = request.data.get("is_active")

        if type(is_active) is not bool:
            return Response(
                {"error": "is_active must be true or false."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        supplier.is_active = is_active
        supplier.save(update_fields=["is_active", "updated_at"])

        return Response({
            "message": (
                "Supplier activated successfully."
                if is_active
                else "Supplier deactivated successfully."
            ),
            "supplier": SupplierSerializer(supplier).data,
        }, status=status.HTTP_200_OK)


# =====================================
# CUSTOMER MANAGEMENT APIs
# =====================================

class CustomerListAPIView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        customers = User.objects.filter(
            is_staff=False,
            is_superuser=False,
        ).order_by("-date_joined")

        search_query = request.query_params.get("search", "").strip()

        if search_query:
            customers = customers.filter(
                Q(username__icontains=search_query)
                | Q(first_name__icontains=search_query)
                | Q(last_name__icontains=search_query)
                | Q(email__icontains=search_query)
            )

        customer_data = [{
            "id": customer.id,
            "username": customer.username,
            "first_name": customer.first_name,
            "last_name": customer.last_name,
            "full_name": (
                f"{customer.first_name} {customer.last_name}".strip()
                or customer.username
            ),
            "email": customer.email,
            "date_joined": customer.date_joined,
            "is_active": customer.is_active,
        } for customer in customers]

        return Response({
            "total_customers": len(customer_data),
            "customers": customer_data,
        })


class CustomerAccountStatusAPIView(APIView):
    """Allow an administrator to activate or deactivate a customer account."""

    permission_classes = [IsAdminUser]

    def patch(self, request, pk):
        try:
            customer = User.objects.get(
                pk=pk,
                is_staff=False,
                is_superuser=False,
            )
        except User.DoesNotExist:
            return Response(
                {"error": "Customer not found."},
                status=status.HTTP_404_NOT_FOUND,
            )

        is_active = request.data.get("is_active")

        if type(is_active) is not bool:
            return Response(
                {"error": "is_active must be true or false."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        customer.is_active = is_active
        customer.save(update_fields=["is_active"])

        return Response({
            "message": (
                "Customer account activated successfully."
                if is_active
                else "Customer account deactivated successfully."
            ),
            "customer": {
                "id": customer.id,
                "username": customer.username,
                "is_active": customer.is_active,
            },
        }, status=status.HTTP_200_OK)


# =====================================
# CUSTOMER REGISTRATION API
# =====================================

class CustomerRegisterAPIView(generics.CreateAPIView):
    serializer_class = RegisterSerializer
    permission_classes = [AllowAny]


# =====================================
# CUSTOMER LOGIN API
# =====================================

class CustomerLoginAPIView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        username = request.data.get("username")
        password = request.data.get("password")

        if not username or not password:
            return Response(
                {"error": "Username and password are required."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        user = authenticate(
            request,
            username=username,
            password=password,
        )

        if user is not None:
            token, created = Token.objects.get_or_create(user=user)

            return Response({
                "message": "Login successful.",
                "token": token.key,
                "user": {
                    "id": user.id,
                    "username": user.username,
                    "email": user.email,
                    "first_name": user.first_name,
                    "last_name": user.last_name,
                },
            }, status=status.HTTP_200_OK)

        return Response(
            {"error": "Invalid username or password."},
            status=status.HTTP_401_UNAUTHORIZED,
        )


# =====================================
# CUSTOMER LOGOUT API
# =====================================

class CustomerLogoutAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        request.user.auth_token.delete()

        return Response(
            {"message": "Logout successful."},
            status=status.HTTP_200_OK,
        )


# =====================================
# STAFF LOGIN API
# =====================================

@api_view(["POST"])
@permission_classes([AllowAny])
def staff_login(request):
    username = request.data.get("username")
    password = request.data.get("password")

    user = authenticate(username=username, password=password)

    if user is not None and user.is_staff:
        token, created = Token.objects.get_or_create(user=user)

        return Response({
            "message": "Login successful",
            "token": token.key,
        })

    return Response(
        {"message": "Invalid staff credentials"},
        status=status.HTTP_401_UNAUTHORIZED,
    )


# =====================================
# STAFF LOGOUT API
# =====================================

@api_view(["POST"])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAdminUser])
def staff_logout(request):
    request.auth.delete()

    return Response({"message": "Logout successful"})


# =====================================
# CUSTOMER ORDER APIs
# =====================================

class CustomerOrderAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        orders = (
            Order.objects.filter(customer=request.user)
            .prefetch_related("items__product")
            .order_by("-created_at")
        )

        return Response(OrderSerializer(orders, many=True).data)

    @transaction.atomic
    def post(self, request):
        items = request.data.get("items", [])

        if not isinstance(items, list) or not items:
            return Response(
                {"error": "Your order must contain at least one product."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        requested_quantities = {}

        for item in items:
            try:
                product_id = int(item.get("product"))
                quantity = int(item.get("quantity"))
            except (TypeError, ValueError, AttributeError):
                return Response(
                    {"error": "Each item must have a valid product ID and quantity."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            if quantity <= 0:
                return Response(
                    {"error": "Product quantity must be greater than zero."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            requested_quantities[product_id] = (
                requested_quantities.get(product_id, 0) + quantity
            )

        validated_items = []
        total_amount = 0

        for product_id, quantity in requested_quantities.items():
            try:
                product = Product.objects.select_for_update().get(id=product_id)
            except Product.DoesNotExist:
                return Response(
                    {"error": f"Product {product_id} was not found."},
                    status=status.HTTP_404_NOT_FOUND,
                )

            if product.stock_quantity < quantity:
                return Response(
                    {"error": f"Insufficient stock for {product.name}."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            validated_items.append((product, quantity))
            total_amount += product.price * quantity

        order = Order.objects.create(
            customer=request.user,
            total_amount=total_amount,
        )

        for product, quantity in validated_items:
            OrderItem.objects.create(
                order=order,
                product=product,
                quantity=quantity,
                price=product.price,
            )

            product.stock_quantity -= quantity
            product.save(update_fields=["stock_quantity"])

        return Response(
            OrderSerializer(order).data,
            status=status.HTTP_201_CREATED,
        )


class CustomerOrderDetailAPIView(generics.RetrieveAPIView):
    serializer_class = OrderSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return (
            Order.objects.filter(customer=self.request.user)
            .prefetch_related("items__product")
        )

# =====================================
# REPORTS AND ANALYTICS API
# =====================================

class ReportsAnalyticsAPIView(APIView):
    """Return database-backed business reports for administrators."""

    permission_classes = [IsAdminUser]

    def get(self, request):
        products = Product.objects.all()
        orders = Order.objects.all()

        # Business overview
        total_customers = User.objects.filter(
            is_staff=False, is_superuser=False
        ).count()
        total_suppliers = Supplier.objects.count()
        active_suppliers = Supplier.objects.filter(is_active=True).count()

        # Inventory overview
        inventory_summary = {
            "total_products": products.count(),
            "total_stock_units": products.aggregate(
                total=Sum("stock_quantity")
            )["total"] or 0,
            "low_stock_count": products.filter(
                stock_quantity__gt=0, stock_quantity__lte=5
            ).count(),
            "out_of_stock_count": products.filter(stock_quantity=0).count(),
        }

        # Order status counts
        order_status = list(
            orders.values("status")
            .annotate(order_count=Count("id"))
            .order_by("status")
        )

        delivered_orders = orders.filter(status="Delivered")
        delivered_revenue = delivered_orders.aggregate(
            total=Sum("total_amount")
        )["total"] or 0

        non_cancelled_order_value = orders.exclude(
            status="Cancelled"
        ).aggregate(total=Sum("total_amount"))["total"] or 0

        # Monthly delivered sales over the last 180 days
        six_months_ago = timezone.now() - timedelta(days=180)
        monthly_sales = (
            delivered_orders.filter(created_at__gte=six_months_ago)
            .annotate(month=TruncMonth("created_at"))
            .values("month")
            .annotate(
                order_count=Count("id"),
                revenue=Sum("total_amount"),
            )
            .order_by("month")
        )
        monthly_sales_data = [
            {
                "month": item["month"].strftime("%b %Y"),
                "order_count": item["order_count"],
                "revenue": item["revenue"],
            }
            for item in monthly_sales
        ]

        # Top five products by quantity in delivered orders
        best_selling_products = (
            OrderItem.objects.filter(order__status="Delivered")
            .values("product_id", "product__name")
            .annotate(quantity_sold=Sum("quantity"))
            .order_by("-quantity_sold")[:5]
        )
        best_selling_data = [
            {
                "product_id": item["product_id"],
                "product_name": item["product__name"],
                "quantity_sold": item["quantity_sold"],
            }
            for item in best_selling_products
        ]

        return Response({
            "business_overview": {
                "total_products": products.count(),
                "total_customers": total_customers,
                "total_suppliers": total_suppliers,
                "active_suppliers": active_suppliers,
                "total_orders": orders.count(),
            },
            "sales_summary": {
                "delivered_orders": delivered_orders.count(),
                "delivered_revenue": delivered_revenue,
                "non_cancelled_order_value": non_cancelled_order_value,
            },
            "inventory_summary": inventory_summary,
            "order_status": order_status,
            "monthly_sales": monthly_sales_data,
            "best_selling_products": best_selling_data,
        })

