
from rest_framework import serializers
from django.contrib.auth.models import User
from django.db import transaction

from .models import PRIVACY_NOTICE_VERSION, PrivacyConsent, Product


class ProductSerializer(serializers.ModelSerializer):
    class Meta:
        model = Product
        fields = '__all__'


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(
        write_only=True,
        min_length=8
    )
    privacy_consent = serializers.BooleanField(write_only=True)

    class Meta:
        model = User
        fields = [
            'id',
            'username',
            'email',
            'first_name',
            'last_name',
            'password',
            'privacy_consent',
        ]

    def validate_privacy_consent(self, value):
        if not value:
            raise serializers.ValidationError(
                "You must agree to the privacy notice to create an account."
            )
        return value

    # Save the account and the consent together, or neither.
    @transaction.atomic
    def create(self, validated_data):
        user = User.objects.create_user(
            username=validated_data['username'],
            email=validated_data['email'],
            first_name=validated_data.get('first_name', ''),
            last_name=validated_data.get('last_name', ''),
            password=validated_data['password'],
        )
        PrivacyConsent.objects.create(
            user=user,
            notice_version=PRIVACY_NOTICE_VERSION,
        )
        return user
