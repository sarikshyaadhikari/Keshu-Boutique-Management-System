from django.contrib.auth.models import User
from rest_framework import status
from rest_framework.authtoken.models import Token
from rest_framework.test import APITestCase

from .models import Product


class ProductPermissionTests(APITestCase):
    """Anyone can view products, but only staff can change them."""

    list_url = "/api/products/"

    def setUp(self):
        self.product = Product.objects.create(
            name="Test Saree",
            category="Sarees",
            price="50.00",
            stock_quantity=5,
        )
        self.detail_url = f"{self.list_url}{self.product.pk}/"
        self.new_product = {
            "name": "New Kurta",
            "category": "Traditional Wear",
            "price": "80.00",
            "stock_quantity": 3,
        }
        self.customer = User.objects.create_user("customer", password="dummy-pass-1")
        self.staff = User.objects.create_user(
            "staff", password="dummy-pass-2", is_staff=True
        )

    def log_in(self, user):
        token = Token.objects.create(user=user)
        self.client.credentials(HTTP_AUTHORIZATION=f"Token {token.key}")

    def assert_changes_refused(self, expected_status):
        responses = [
            self.client.post(self.list_url, self.new_product),
            self.client.put(self.detail_url, self.new_product),
            self.client.patch(self.detail_url, {"price": "1.00"}),
            self.client.delete(self.detail_url),
        ]
        for response in responses:
            self.assertEqual(response.status_code, expected_status)

        # The original product must be unchanged.
        self.assertEqual(Product.objects.count(), 1)
        self.product.refresh_from_db()
        self.assertEqual(self.product.name, "Test Saree")
        self.assertEqual(str(self.product.price), "50.00")

    def test_visitor_can_view_products(self):
        for url in (self.list_url, self.detail_url):
            self.assertEqual(self.client.get(url).status_code, status.HTTP_200_OK)

    def test_visitor_cannot_change_products(self):
        self.assert_changes_refused(status.HTTP_401_UNAUTHORIZED)

    def test_customer_can_view_products(self):
        self.log_in(self.customer)
        for url in (self.list_url, self.detail_url):
            self.assertEqual(self.client.get(url).status_code, status.HTTP_200_OK)

    def test_customer_cannot_change_products(self):
        self.log_in(self.customer)
        self.assert_changes_refused(status.HTTP_403_FORBIDDEN)

    def test_staff_can_add_edit_and_delete_products(self):
        self.log_in(self.staff)

        response = self.client.post(self.list_url, self.new_product)
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

        response = self.client.put(self.detail_url, self.new_product)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.product.refresh_from_db()
        self.assertEqual(self.product.name, "New Kurta")

        response = self.client.delete(self.detail_url)
        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
        self.assertFalse(Product.objects.filter(pk=self.product.pk).exists())
