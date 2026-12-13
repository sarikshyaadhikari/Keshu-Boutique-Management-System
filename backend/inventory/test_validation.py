from django.contrib.auth.models import User
from rest_framework import status
from rest_framework.authtoken.models import Token
from rest_framework.test import APITestCase

from .models import Product


class ProductValidationTests(APITestCase):
    url = "/api/products/"

    def setUp(self):
        staff = User.objects.create_user(
            "staff", password="dummy-pass-1", is_staff=True
        )
        token = Token.objects.create(user=staff)
        self.client.credentials(HTTP_AUTHORIZATION=f"Token {token.key}")
        self.details = {
            "name": "Test Saree",
            "category": "Sarees",
            "price": "50.00",
            "stock_quantity": 5,
        }

    def test_negative_price_and_stock_are_refused(self):
        for field, value in (("price", "-0.01"), ("stock_quantity", -1)):
            response = self.client.post(self.url, {**self.details, field: value})

            self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
            self.assertIn(field, response.data)

        self.assertFalse(Product.objects.exists())

    def test_price_cannot_be_edited_to_a_negative_value(self):
        product = Product.objects.create(**self.details)

        response = self.client.patch(f"{self.url}{product.pk}/", {"price": "-5"})

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        product.refresh_from_db()
        self.assertEqual(str(product.price), "50.00")


class RegistrationValidationTests(APITestCase):
    url = "/api/register/"

    def setUp(self):
        self.details = {
            "username": "newcustomer",
            "email": "new@example.com",
            "first_name": "Demo",
            "last_name": "Customer",
            "password": "Maroon-Kite-58",
            "privacy_consent": True,
        }

    def register(self, **changes):
        return self.client.post(
            self.url, {**self.details, **changes}, format="json"
        )

    def test_valid_details_are_accepted(self):
        response = self.register()

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertNotIn("password", response.data)
        self.assertTrue(
            User.objects.get(username="newcustomer").check_password("Maroon-Kite-58")
        )

    def test_weak_passwords_are_refused(self):
        weak_passwords = {
            "too short": "Kite-58",
            "too common": "password123",
            "only numbers": "8301947265",
            "same as username": "newcustomer",
        }
        for reason, password in weak_passwords.items():
            with self.subTest(reason):
                response = self.register(password=password)

                self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
                self.assertIn("password", response.data)

        self.assertFalse(User.objects.exists())

    def test_registered_email_is_refused(self):
        self.assertEqual(self.register().status_code, status.HTTP_201_CREATED)

        # Capital letters must not get around the check.
        for email in ("new@example.com", "NEW@Example.com"):
            response = self.register(username="another", email=email)

            self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
            self.assertIn("email", response.data)

        self.assertEqual(User.objects.count(), 1)

    def test_email_is_required(self):
        del self.details["email"]

        for response in (self.register(), self.register(email="")):
            self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
            self.assertIn("email", response.data)
