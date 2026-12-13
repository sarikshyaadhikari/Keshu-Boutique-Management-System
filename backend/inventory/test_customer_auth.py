from django.contrib.auth.models import User
from rest_framework import status
from rest_framework.authtoken.models import Token
from rest_framework.test import APITestCase


class CustomerLogoutTests(APITestCase):
    def setUp(self):
        User.objects.create_user("customer", password="dummy-pass-1")

    def test_logout_cancels_the_login_token(self):
        response = self.client.post(
            "/api/login/",
            {"username": "customer", "password": "dummy-pass-1"},
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        token = response.data["token"]

        self.client.credentials(HTTP_AUTHORIZATION=f"Token {token}")
        response = self.client.post("/api/logout/")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertFalse(Token.objects.filter(key=token).exists())

        # The cancelled token can no longer be used.
        response = self.client.post("/api/logout/")
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_logout_without_login_is_refused(self):
        response = self.client.post("/api/logout/")
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)
