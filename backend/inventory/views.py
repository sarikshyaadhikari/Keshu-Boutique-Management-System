from rest_framework import generics
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.authtoken.models import Token
from django.contrib.auth import authenticate
from rest_framework.decorators import authentication_classes
from rest_framework.authentication import TokenAuthentication
from rest_framework.permissions import IsAdminUser

from .models import Product
from .serializers import ProductSerializer


# Display and create products.
class ProductListCreateAPIView(generics.ListCreateAPIView):
    queryset = Product.objects.all().order_by("-created_at")
    serializer_class = ProductSerializer


# View, update and delete individual products.
class ProductDetailAPIView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Product.objects.all()
    serializer_class = ProductSerializer


# Staff login authentication.
@api_view(["POST"])
@permission_classes([AllowAny])
def staff_login(request):

    # Get login details from the frontend.
    username = request.data.get("username")
    password = request.data.get("password")

    # Check username and password.
    user = authenticate(username=username, password=password)

    # Check if the user is a staff member.
    if user is not None and user.is_staff:
        token, created = Token.objects.get_or_create(user=user)

        return Response({
            "message": "Login successful",
            "token": token.key
        })

    # Display error for incorrect login details.
    return Response({
        "message": "Invalid staff credentials"
    }, status=401)
    # Staff logout API.
@api_view(["POST"])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAdminUser])
def staff_logout(request):

    # Delete the authentication token.
    request.auth.delete()

    return Response({
        "message": "Logout successful"
    })