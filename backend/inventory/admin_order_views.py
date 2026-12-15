
from rest_framework import generics, status
from rest_framework.permissions import IsAdminUser
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Order
from .serializers import OrderSerializer


# =====================================
# ADMIN ORDER MANAGEMENT
# =====================================

class AdminOrderListAPIView(generics.ListAPIView):
    """
    Allows administrators to retrieve all customer orders,
    including customer details and ordered products.
    """

    serializer_class = OrderSerializer
    permission_classes = [IsAdminUser]

    def get_queryset(self):
        orders = (
            Order.objects
            .select_related("customer")
            .prefetch_related("items__product")
            .order_by("-created_at")
        )

        # Optional order-status filter.
        order_status = self.request.query_params.get("status")

        if order_status:
            orders = orders.filter(status=order_status)

        return orders


class AdminOrderStatusUpdateAPIView(APIView):
    """
    Allows administrators to update an order's status.
    """

    permission_classes = [IsAdminUser]

    def patch(self, request, pk):
        try:
            order = Order.objects.get(pk=pk)

        except Order.DoesNotExist:
            return Response(
                {"error": "Order not found."},
                status=status.HTTP_404_NOT_FOUND,
            )

        new_status = request.data.get("status")

        if not isinstance(new_status, str) or not new_status.strip():
            return Response(
                {"error": "A valid order status is required."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        new_status = new_status.strip()

        # Get the valid choices directly from the Order model.
        status_field = Order._meta.get_field("status")
        valid_statuses = [
            choice[0] for choice in status_field.choices
        ]

        if new_status not in valid_statuses:
            return Response(
                {
                    "error": "Invalid order status.",
                    "valid_statuses": valid_statuses,
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        order.status = new_status
        order.save(update_fields=["status", "updated_at"])

        return Response(
            {
                "message": "Order status updated successfully.",
                "order": OrderSerializer(order).data,
            },
            status=status.HTTP_200_OK,
        )
