from rest_framework import generics
<<<<<<< HEAD
=======
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.views import APIView
from rest_framework.response import Response
>>>>>>> 4f998d2 (Implement customer order management API)
from rest_framework import status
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

from django.contrib.auth import authenticate

from .models import Product
from .permissions import IsStaffOrReadOnly
from .serializers import ProductSerializer, RegisterSerializer


# ------------------------------
# PRODUCT APIs
# ------------------------------

class ProductListCreateAPIView(generics.ListCreateAPIView):
    queryset = Product.objects.all().order_by("-created_at")
    serializer_class = ProductSerializer
    permission_classes = [IsStaffOrReadOnly]


# View, update and delete individual products.
class ProductDetailAPIView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Product.objects.all()
    serializer_class = ProductSerializer
    permission_classes = [IsStaffOrReadOnly]


# ------------------------------
# CUSTOMER REGISTRATION API
# ------------------------------

class CustomerRegisterAPIView(generics.CreateAPIView):
    serializer_class = RegisterSerializer
    permission_classes = [AllowAny]


# ------------------------------
# CUSTOMER LOGIN API
# ------------------------------

class CustomerLoginAPIView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        username = request.data.get("username")
        password = request.data.get("password")

        if not username or not password:
            return Response(
                {"error": "Username and password are required."},
                status=status.HTTP_400_BAD_REQUEST
            )

        user = authenticate(
            request,
            username=username,
            password=password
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
                }
            }, status=status.HTTP_200_OK)

        return Response(
            {"error": "Invalid username or password."},
            status=status.HTTP_401_UNAUTHORIZED
        )


# ------------------------------
# CUSTOMER LOGOUT API
# ------------------------------

class CustomerLogoutAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        request.user.auth_token.delete()

        return Response(
            {"message": "Logout successful."},
            status=status.HTTP_200_OK
        )


# ------------------------------
# STAFF LOGIN API
# ------------------------------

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


# ------------------------------
# STAFF LOGOUT API
# ------------------------------

@api_view(["POST"])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAdminUser])
def staff_logout(request):

    # Delete the authentication token.
    request.auth.delete()

    return Response({
        "message": "Logout successful"
    })
