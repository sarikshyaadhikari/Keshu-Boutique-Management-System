from django.contrib.auth.models import User
from rest_framework import status
from rest_framework.test import APITestCase

from .models import PRIVACY_NOTICE_VERSION, PrivacyConsent


class PrivacyConsentTests(APITestCase):
    """An account is only created when the customer agrees to the notice."""

    url = "/api/register/"

    def setUp(self):
        self.details = {
            "username": "customer",
            "email": "customer@example.com",
            "first_name": "Demo",
            "last_name": "Customer",
            "password": "dummy-pass-1",
        }

    def test_consent_is_recorded_with_the_account(self):
        response = self.client.post(
            self.url, {**self.details, "privacy_consent": True}, format="json"
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        consent = PrivacyConsent.objects.get(user__username="customer")
        self.assertEqual(consent.notice_version, PRIVACY_NOTICE_VERSION)
        self.assertIsNotNone(consent.agreed_at)

    def test_registration_without_consent_is_refused(self):
        for details in (
            self.details,
            {**self.details, "privacy_consent": False},
        ):
            response = self.client.post(self.url, details, format="json")

            self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
            self.assertIn("privacy_consent", response.data)

        self.assertFalse(User.objects.exists())
