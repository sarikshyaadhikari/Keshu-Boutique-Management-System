
from rest_framework import serializers

from django.contrib.auth.models import User
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError
from django.db import transaction

from .models import (
    Product,
    Supplier,
    PrivacyConsent,
    Order,
    OrderItem,
    PRIVACY_NOTICE_VERSION,
)


# =====================================
# PRODUCT SERIALIZER
# =====================================

class ProductSerializer(serializers.ModelSerializer):
    """
    Serializes product information for the product
    and inventory management APIs.
    """

    class Meta:
        model = Product
        fields = "__all__"


# =====================================
# SUPPLIER SERIALIZER
# =====================================

class SupplierSerializer(serializers.ModelSerializer):
    """
    Serializes supplier information for the
    Supplier Management module.
    """

    class Meta:
        model = Supplier
        fields = "__all__"
        read_only_fields = [
            "id",
            "created_at",
            "updated_at",
        ]

    def validate_supplier_name(self, value):
        if not value.strip():
            raise serializers.ValidationError(
                "Supplier name cannot be empty."
            )
        return value.strip()

    def validate_contact_person(self, value):
        if not value.strip():
            raise serializers.ValidationError(
                "Contact person cannot be empty."
            )
        return value.strip()

    def validate_phone(self, value):
        if not value.strip():
            raise serializers.ValidationError(
                "Phone number cannot be empty."
            )
        return value.strip()


# =====================================
# CUSTOMER REGISTRATION SERIALIZER
# =====================================

class RegisterSerializer(serializers.ModelSerializer):
    """
    Handles new customer registration.

    Validates email uniqueness, password strength
    and mandatory privacy notice consent.
    """

    email = serializers.EmailField(max_length=254)

    password = serializers.CharField(
        write_only=True,
        min_length=8
    )

    privacy_consent = serializers.BooleanField(
        write_only=True
    )

    class Meta:
        model = User
        fields = [
            "id",
            "username",
            "email",
            "first_name",
            "last_name",
            "password",
            "privacy_consent",
        ]

    def validate_email(self, value):
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError(
                "An account with this email address already exists."
            )

        return value

    def validate_privacy_consent(self, value):
        if not value:
            raise serializers.ValidationError(
                "You must agree to the privacy notice to create an account."
            )

        return value

    def validate(self, attrs):
        # Create a temporary user instance so Django can
        # check the password against its validation rules.
        user = User(
            username=attrs["username"],
            email=attrs["email"],
            first_name=attrs.get("first_name", ""),
            last_name=attrs.get("last_name", ""),
        )

        try:
            validate_password(attrs["password"], user)

        except DjangoValidationError as error:
            raise serializers.ValidationError({
                "password": error.messages
            })

        return attrs

    @transaction.atomic
    def create(self, validated_data):
        # Create the customer account securely.
        user = User.objects.create_user(
            username=validated_data["username"],
            email=validated_data["email"],
            first_name=validated_data.get("first_name", ""),
            last_name=validated_data.get("last_name", ""),
            password=validated_data["password"],
        )

        # Store the customer's privacy notice consent.
        PrivacyConsent.objects.create(
            user=user,
            notice_version=PRIVACY_NOTICE_VERSION,
        )

        return user


# =====================================
# ORDER ITEM SERIALIZER
# =====================================

class OrderItemSerializer(serializers.ModelSerializer):
    """
    Returns individual products included in an order.
    """

    product_name = serializers.CharField(
        source="product.name",
        read_only=True
    )

    class Meta:
        model = OrderItem
        fields = [
            "id",
            "product",
            "product_name",
            "quantity",
            "price",
        ]


# =====================================
# ORDER SERIALIZER
# =====================================

class OrderSerializer(serializers.ModelSerializer):
    """
    Serializes customer order information and
    the products included in each order.
    """

    customer_username = serializers.CharField(
        source="customer.username",
        read_only=True
    )

    items = OrderItemSerializer(
        many=True,
        read_only=True
    )

    class Meta:
        model = Order
        fields = [
            "id",
            "customer",
            "customer_username",
            "items",
            "total_amount",
            "status",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "customer",
            "total_amount",
            "status",
            "created_at",
            "updated_at",
        ]
