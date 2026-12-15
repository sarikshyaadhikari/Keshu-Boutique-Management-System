
/*
=========================================================
KESHU BOUTIQUE COLLECTION
Main React Application - App.jsx
=========================================================

Purpose:
This file contains the main frontend functionality of
the Keshu Boutique Management System.

Technologies:
- React.js: Builds the user interface.
- JavaScript: Handles application logic.
- Fetch API: Communicates with the Django backend.
- CSS: Controls the application's appearance.

Main functionality:
1. Dashboard
2. Product Management
3. Add Products
4. Edit Products
5. Delete Products
6. Search Products
7. Display Product Stock Status
=========================================================
*/

// Import React Hooks.
// useState manages changing data in the component.
// useEffect runs code when certain component lifecycle
// conditions occur, such as when the component first loads.
import { useEffect, useState } from "react";
import Register from "./pages/Register";
import Login from "./pages/Login";
import Privacy from "./pages/Privacy";
// Import React Router components for navigating between pages.
// Routes: defines the available website addresses.
// Route: connects an address to a React component.
// Navigate: redirects visitors to another address.
import { Routes, Route, Navigate } from "react-router-dom";

// Import the customer-facing homepage.
import Home from "./pages/Home";
// Import the staff login page.
import StaffLogin from "./pages/StaffLoginPage";
// Import the customer Shop page.
import Shop from "./pages/Shop";

// Import the customer shopping cart page.
import Cart from "./pages/Cart";
// Customer order history page.
import MyOrders from "./pages/MyOrders";
import OrderDetails from "./pages/OrderDetails";
// Import the CSS stylesheet used to design the existing admin dashboard.
import "./App.css";


// ========================================================
// API CONFIGURATION
// ========================================================

// This constant stores the URL of the Django product API.
// The React frontend sends requests to this endpoint.
// 127.0.0.1 means the local computer.
// 8000 is the port where the Django backend runs.
// /api/products/ is the product API endpoint.
const API_URL = "http://127.0.0.1:8000/api/products/";
const INVENTORY_API_URL = "http://127.0.0.1:8000/api/inventory/";

// Adds the staff login token to a request.
// Django uses it to check that the user is a staff member.
const staffHeaders = () => ({
  Authorization: `Token ${sessionStorage.getItem("staffToken")}`,
});

// Checks whether Django refused a product change.
const checkStaffAccess = (response) => {
  // 401: the login is missing or has expired, so log in again.
  if (response.status === 401) {
    sessionStorage.removeItem("staffToken");
    window.location.replace("/staff/login");
    throw new Error("Your session has expired. Please log in again.");
  }

  // 403: the user is logged in but is not a staff member.
  if (response.status === 403) {
    throw new Error("Only staff members can make changes to products.");
  }
};


// ========================================================
// INITIAL PRODUCT DATA
// ========================================================

// These are the default values for the product form.
// The form uses these values when adding a new product
// or when the form is reset.
const initialProduct = {
  name: "",                  // Product name.
  description: "",           // Product description.
  category: "Traditional Wear", // Default category.
  price: "",                 // Product price.
  stock_quantity: 0,         // Available stock quantity.
  size: "",                  // Product size.
  colour: "",                // Product colour.
};


// ========================================================
// MAIN REACT COMPONENT
// ========================================================

// App is the main component of the application.
// It contains the dashboard, navigation and product
// management functionality.
function AdminDashboard() {

  // ------------------------------------------------------
  // REACT STATE VARIABLES
  // ------------------------------------------------------

  // Stores the currently selected page.
  // Dashboard is the default page when the app opens.
  const [activePage, setActivePage] = useState("Dashboard");

  // Stores the text entered into the product search field.
  const [search, setSearch] = useState("");

  // Stores the product records retrieved from Django.
  // An empty array means there are initially no products.
  const [products, setProducts] = useState([]);
  // Inventory dashboard data
const [inventorySummary, setInventorySummary] = useState({
  total_products: 0,
  low_stock_count: 0,
  out_of_stock_count: 0,
  total_stock_units: 0,
});

// Inventory search
const [inventorySearch, setInventorySearch] = useState("");

// Inventory loading and error states
const [inventoryLoading, setInventoryLoading] = useState(false);
const [inventoryError, setInventoryError] = useState("");
const [inventorySuccess, setInventorySuccess] = useState("");

// Track the product whose stock is being updated.
const [updatingStockId, setUpdatingStockId] = useState(null);

// Store the quantity currently entered for each product in Inventory.
// The product ID is used as the key so each row keeps its own draft value.
const [inventoryStockDrafts, setInventoryStockDrafts] = useState({});


  // Customer Management state.
  const [customers, setCustomers] = useState([]);
  const [customerSearch, setCustomerSearch] = useState("");
  const [customerLoading, setCustomerLoading] = useState(false);
  const [customerError, setCustomerError] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [customerUpdatingId, setCustomerUpdatingId] = useState(null);
  const [customerSuccess, setCustomerSuccess] = useState("");

  // Supplier Management state.
  const [suppliers, setSuppliers] = useState([]);
  const [supplierSearch, setSupplierSearch] = useState("");
  const [supplierLoading, setSupplierLoading] = useState(false);
  const [supplierSaving, setSupplierSaving] = useState(false);
  const [supplierError, setSupplierError] = useState("");
  const [supplierSuccess, setSupplierSuccess] = useState("");
  const [showSupplierForm, setShowSupplierForm] = useState(false);
  const [editingSupplierId, setEditingSupplierId] = useState(null);
  const [supplierForm, setSupplierForm] = useState({
    supplier_name: "",
    contact_person: "",
    email: "",
    phone: "",
    address: "",
    products_supplied: "",
    is_active: true,
  });


  // Reports and Analytics state.
  const [reports, setReports] = useState(null);
  const [reportsLoading, setReportsLoading] = useState(false);
  const [reportsError, setReportsError] = useState("");

  // Administrator Order Management state.
  const [adminOrders, setAdminOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState("");
  const [ordersSuccess, setOrdersSuccess] = useState("");
  const [updatingOrderId, setUpdatingOrderId] = useState(null);
  const [orderStatusDrafts, setOrderStatusDrafts] = useState({});
  const ORDER_STATUSES = ["Pending", "Confirmed", "Processing", "Shipped", "Delivered", "Cancelled"];


  // Tracks whether product information is being loaded.
  const [loading, setLoading] = useState(true);

  // Stores error messages from API requests or operations.
  const [error, setError] = useState("");

  // Controls whether the Add/Edit Product form is visible.
  const [showAddForm, setShowAddForm] = useState(false);

  // Tracks whether a product is currently being saved.
  const [saving, setSaving] = useState(false);

  // Stores success messages after completed operations.
  const [success, setSuccess] = useState("");

  // Stores the current values entered in the product form.
  // It starts with the default values from initialProduct.
  const [newProduct, setNewProduct] = useState(initialProduct);

  // Stores the ID of the product currently being edited.
  // null means that no product is currently selected.
  const [editingProduct, setEditingProduct] = useState(null);


  // ------------------------------------------------------
  // SIDEBAR NAVIGATION ITEMS
  // ------------------------------------------------------

  // These names are displayed as navigation options
  // in the application's sidebar.
  const menuItems = [
    "Dashboard",
    "Products",
    "Inventory",
    "Orders",
    "Customers",
    "Suppliers",
    "Reports",
  ];


  // ------------------------------------------------------
  // SAMPLE ORDER DATA
  // ------------------------------------------------------

  // These order records are demonstration data.
  // They are hard-coded in this frontend file.
  // They are not currently retrieved from the Django API.
  const orders = [
    {
      id: "#ORD-001",          // Order reference number.
      customer: "Anita Sharma", // Customer name.
      date: "16 Nov 2026",     // Order date.
      amount: "$150",          // Order amount.
      status: "Confirmed",     // Order status.
    },
    {
      id: "#ORD-002",
      customer: "Priya Karki",
      date: "15 Nov 2026",
      amount: "$220",
      status: "Processing",
    },
    {
      id: "#ORD-003",
      customer: "Maya Gurung",
      date: "15 Nov 2026",
      amount: "$85",
      status: "Pending",
    },
  ];


  // ========================================================
  // FUNCTION 1: FETCH PRODUCTS FROM DJANGO
  // ========================================================

  // This asynchronous function retrieves product records
  // from the Django REST Framework API.
  const fetchProducts = async () => {
    try {

      // Set loading to true while the request is running.
      setLoading(true);

      // Clear any previous error message.
      setError("");

      // Send a GET request to retrieve products from Django.
      // await pauses this function until the request completes.
      const response = await fetch(API_URL);

      // Check whether the HTTP response was successful.
      // If not, throw an error that will be handled by catch.
      if (!response.ok) {
        throw new Error("Unable to retrieve products from Django.");
      }

      // Convert the JSON response into JavaScript data.
      const data = await response.json();

      // Save the retrieved product records in React state.
      // React updates the interface when this state changes.
      setProducts(data);

    } catch (err) {

      // Store the error message if the request fails.
      setError(err.message);

    } finally {

      // Stop the loading state whether the request succeeds
      // or fails.
      setLoading(false);
    }
  };

// ========================================================
// FUNCTION: FETCH INVENTORY FROM DJANGO
// ========================================================

const fetchInventory = async () => {
  try {
    setInventoryLoading(true);
    setInventoryError("");
    setInventorySuccess("");

    const response = await fetch(INVENTORY_API_URL, {
      method: "GET",
      headers: {
        ...staffHeaders(),
      },
    });

    checkStaffAccess(response);

    if (!response.ok) {
      throw new Error("Unable to retrieve inventory.");
    }

    const data = await response.json();

    setInventorySummary(data.summary);
    setProducts(data.products);

  } catch (err) {
    setInventoryError(err.message);
  } finally {
    setInventoryLoading(false);
  }
};

// ========================================================
// FUNCTION: FETCH CUSTOMERS FROM DJANGO
// ========================================================

const fetchCustomers = async () => {
  try {
    setCustomerLoading(true);
    setCustomerError("");

    const response = await fetch(
      `http://127.0.0.1:8000/api/customers/?search=${encodeURIComponent(customerSearch)}`,
      {
        method: "GET",
        headers: {
          ...staffHeaders(),
        },
      }
    );

    checkStaffAccess(response);

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || data.error || "Unable to retrieve customers.");
    }

    setCustomers(data.customers || []);
  } catch (err) {
    setCustomerError(err.message);
    setCustomers([]);
  } finally {
    setCustomerLoading(false);
  }
};

// ========================================================
// FUNCTION: ACTIVATE OR DEACTIVATE A CUSTOMER ACCOUNT
// ========================================================

const updateCustomerStatus = async (customer) => {
  const nextStatus = !customer.is_active;
  const action = nextStatus ? "activate" : "deactivate";

  const confirmed = window.confirm(
    `Are you sure you want to ${action} ${customer.full_name || customer.username}'s account?`
  );
  if (!confirmed) return;

  try {
    setCustomerUpdatingId(customer.id);
    setCustomerError("");
    setCustomerSuccess("");

    const response = await fetch(
      `http://127.0.0.1:8000/api/customers/${customer.id}/status/`,
      {
        method: "PATCH",
        headers: {
          ...staffHeaders(),
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ is_active: nextStatus }),
      }
    );

    checkStaffAccess(response);
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.detail || data.error || "Unable to update customer account status.");
    }

    setCustomerSuccess(data.message || `Customer account ${nextStatus ? "activated" : "deactivated"} successfully.`);
    await fetchCustomers();
    setSelectedCustomer((current) =>
      current && current.id === customer.id
        ? { ...current, is_active: nextStatus }
        : current
    );
  } catch (err) {
    setCustomerError(err.message);
  } finally {
    setCustomerUpdatingId(null);
  }
};


// ========================================================
// SUPPLIER MANAGEMENT FUNCTIONS
// ========================================================

const SUPPLIER_API_URL = "http://127.0.0.1:8000/api/suppliers/";

// Retrieve suppliers and optionally filter the list.
const fetchSuppliers = async (searchValue = supplierSearch) => {
  try {
    setSupplierLoading(true);
    setSupplierError("");

    const url = new URL(SUPPLIER_API_URL);
    if (searchValue.trim()) {
      url.searchParams.set("search", searchValue.trim());
    }

    const response = await fetch(url, {
      method: "GET",
      headers: staffHeaders(),
    });

    checkStaffAccess(response);

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.detail || data.error || "Unable to retrieve suppliers.");
    }

    setSuppliers(Array.isArray(data) ? data : data.results || []);
  } catch (err) {
    setSupplierError(err.message || "Unable to retrieve suppliers.");
    setSuppliers([]);
  } finally {
    setSupplierLoading(false);
  }
};

// Reset and close the supplier form.
const resetSupplierForm = () => {
  setShowSupplierForm(false);
  setEditingSupplierId(null);
  setSupplierForm({
    supplier_name: "",
    contact_person: "",
    email: "",
    phone: "",
    address: "",
    products_supplied: "",
    is_active: true,
  });
};

// Open the form with the selected supplier's existing information.
const editSupplier = (supplier) => {
  setEditingSupplierId(supplier.id);
  setSupplierForm({
    supplier_name: supplier.supplier_name || "",
    contact_person: supplier.contact_person || "",
    email: supplier.email || "",
    phone: supplier.phone || "",
    address: supplier.address || "",
    products_supplied: supplier.products_supplied || "",
    is_active: supplier.is_active,
  });
  setShowSupplierForm(true);
  setSupplierError("");
  setSupplierSuccess("");
};

// Create a supplier or update the selected supplier.
const saveSupplier = async (event) => {
  event.preventDefault();
  setSupplierSaving(true);
  setSupplierError("");
  setSupplierSuccess("");

  try {
    const isEditing = editingSupplierId !== null;
    const endpoint = isEditing
      ? `${SUPPLIER_API_URL}${editingSupplierId}/`
      : SUPPLIER_API_URL;

    const response = await fetch(endpoint, {
      method: isEditing ? "PUT" : "POST",
      headers: {
        ...staffHeaders(),
        "Content-Type": "application/json",
      },
      body: JSON.stringify(supplierForm),
    });

    checkStaffAccess(response);
    const data = response.status === 204 ? {} : await response.json();

    if (!response.ok) {
      const message = Object.entries(data)
        .map(([field, value]) =>
          `${field}: ${Array.isArray(value) ? value.join(", ") : value}`
        )
        .join(" | ");
      throw new Error(message || "Unable to save supplier.");
    }

    setSupplierSuccess(
      isEditing ? "Supplier updated successfully." : "Supplier added successfully."
    );
    resetSupplierForm();
    await fetchSuppliers("");
    setSupplierSearch("");
  } catch (err) {
    setSupplierError(err.message || "Unable to save supplier.");
  } finally {
    setSupplierSaving(false);
  }
};

// Change a supplier's active status.
const toggleSupplierStatus = async (supplier) => {
  const nextStatus = !supplier.is_active;
  setSupplierError("");
  setSupplierSuccess("");

  try {
    const response = await fetch(`${SUPPLIER_API_URL}${supplier.id}/status/`, {
      method: "PATCH",
      headers: {
        ...staffHeaders(),
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ is_active: nextStatus }),
    });

    checkStaffAccess(response);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || data.error || "Unable to update supplier status.");
    }

    setSupplierSuccess(
      data.message || `Supplier ${nextStatus ? "activated" : "deactivated"} successfully.`
    );
    await fetchSuppliers();
  } catch (err) {
    setSupplierError(err.message || "Unable to update supplier status.");
  }
};

// Delete a supplier after staff confirmation.
const deleteSupplier = async (supplier) => {
  const confirmed = window.confirm(
    `Are you sure you want to delete ${supplier.supplier_name}?`
  );
  if (!confirmed) return;

  setSupplierError("");
  setSupplierSuccess("");

  try {
    const response = await fetch(`${SUPPLIER_API_URL}${supplier.id}/`, {
      method: "DELETE",
      headers: staffHeaders(),
    });

    checkStaffAccess(response);
    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      throw new Error(data.detail || data.error || "Unable to delete supplier.");
    }

    setSupplierSuccess("Supplier deleted successfully.");
    await fetchSuppliers();
  } catch (err) {
    setSupplierError(err.message || "Unable to delete supplier.");
  }
};


// ========================================================
// ADMINISTRATOR ORDER MANAGEMENT FUNCTIONS
// ========================================================

const ADMIN_ORDERS_API_URL = "http://127.0.0.1:8000/api/admin/orders/";

const fetchAdminOrders = async () => {
  try {
    setOrdersLoading(true);
    setOrdersError("");
    const response = await fetch(ADMIN_ORDERS_API_URL, {
      method: "GET",
      headers: staffHeaders(),
    });
    checkStaffAccess(response);
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.detail || data.error || "Unable to retrieve customer orders.");
    }
    const records = Array.isArray(data) ? data : data.results || [];
    setAdminOrders(records);
    setOrderStatusDrafts((previous) => {
      const drafts = { ...previous };
      records.forEach((order) => {
        drafts[order.id] = order.status;
      });
      return drafts;
    });
  } catch (err) {
    setOrdersError(err.message || "Unable to retrieve customer orders.");
    setAdminOrders([]);
  } finally {
    setOrdersLoading(false);
  }
};

const updateAdminOrderStatus = async (order) => {
  const newStatus = orderStatusDrafts[order.id] || order.status;
  if (!ORDER_STATUSES.includes(newStatus)) {
    setOrdersError("Please select a valid order status.");
    return;
  }
  if (newStatus === order.status) {
    setOrdersSuccess("This order already has that status.");
    setOrdersError("");
    return;
  }
  try {
    setUpdatingOrderId(order.id);
    setOrdersError("");
    setOrdersSuccess("");
    const response = await fetch(`${ADMIN_ORDERS_API_URL}${order.id}/status/`, {
      method: "PATCH",
      headers: { ...staffHeaders(), "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus }),
    });
    checkStaffAccess(response);
    const data = await response.json();
    if (!response.ok) {
      const valid = data.valid_statuses ? ` Valid statuses: ${data.valid_statuses.join(", ")}.` : "";
      throw new Error((data.detail || data.error || "Unable to update order status.") + valid);
    }
    setOrdersSuccess(data.message || `Order #${order.id} updated to ${newStatus}.`);
    await fetchAdminOrders();
    if (reports) await fetchReports();
  } catch (err) {
    setOrdersError(err.message || "Unable to update order status.");
  } finally {
    setUpdatingOrderId(null);
  }
};

// REPORTS AND ANALYTICS FUNCTIONS
// ========================================================

// Retrieve live report data from the administrator-only Django API.
const fetchReports = async () => {
  try {
    setReportsLoading(true);
    setReportsError("");

    const response = await fetch("http://127.0.0.1:8000/api/reports/", {
      method: "GET",
      headers: staffHeaders(),
    });

    checkStaffAccess(response);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || data.error || "Unable to retrieve reports.");
    }

    setReports(data);
  } catch (err) {
    setReportsError(err.message || "Unable to retrieve reports.");
  } finally {
    setReportsLoading(false);
  }
};

// Format report currency values consistently.
const formatReportCurrency = (value) =>
  `$${Number(value || 0).toLocaleString("en-AU", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

// ========================================================
// FUNCTION: UPDATE PRODUCT STOCK
// ========================================================

const updateProductStock = async (productId, quantity) => {
  const newQuantity = Number(quantity);

  if (!Number.isInteger(newQuantity) || newQuantity < 0) {
    setInventoryError("Enter a valid non-negative whole number.");
    return;
  }

  try {
    setUpdatingStockId(productId);
    setInventoryError("");
    setInventorySuccess("");

    const response = await fetch(
      `${INVENTORY_API_URL}${productId}/stock/`,
      {
        method: "PATCH",
        headers: {
          ...staffHeaders(),
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          stock_quantity: newQuantity,
        }),
      }
    );

    checkStaffAccess(response);

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Unable to update stock.");
    }

    setInventorySuccess("Stock updated successfully.");
    await fetchInventory();

  } catch (err) {
    setInventoryError(err.message);
  } finally {
    setUpdatingStockId(null);
  }
};



  // ========================================================
  // FUNCTION 2: LOAD PRODUCTS WHEN THE APP OPENS
  // ========================================================

  useEffect(() => {
  const loadProducts = async () => {
    await fetchProducts();
  };

  loadProducts();
}, []);


  // ========================================================
  // FUNCTION 3: HANDLE PRODUCT FORM INPUT CHANGES
  // ========================================================

  // This function runs when a user changes a form field.
  const handleInputChange = (e) => {

    // Get the input field's name and current value.
    const { name, value } = e.target;

    // Update the product form state.
    setNewProduct((previous) => ({

      // Preserve all the existing product field values.
      ...previous,

      // Update only the field that the user changed.
      // The field name is used as a dynamic property name.
      [name]: value,
    }));
  };


  // ========================================================
  // FUNCTION 4: ADD A NEW PRODUCT
  // ========================================================

  // This function sends new product information to Django.
  const handleAddProduct = async (e) => {

    // Prevent the browser from refreshing the page
    // when the form is submitted.
    e.preventDefault();

    // Indicate that the save operation is in progress.
    setSaving(true);

    // Clear previous messages.
    setError("");
    setSuccess("");

    try {

      // Send a POST request to the Django product endpoint.
      // POST is used to create a new product record.
      const response = await fetch(API_URL, {
        method: "POST",

        // Tell Django that the request body contains JSON.
        headers: {
          "Content-Type": "application/json",
          ...staffHeaders(),
        },

        // Convert the JavaScript product object into JSON.
        body: JSON.stringify({

          // Include all values currently entered in the form.
          ...newProduct,

          // Convert price from a string into a number.
          price: Number(newProduct.price),

          // Convert stock quantity into a number.
          stock_quantity: Number(newProduct.stock_quantity),
        }),
      });

      // Stop if Django refused the change.
      checkStaffAccess(response);

      // Read the response returned by Django.
      const data = await response.json();

      // Check whether the server successfully created the product.
      if (!response.ok) {
        throw new Error(JSON.stringify(data));
      }

      // Reset the form to its default values.
      setNewProduct(initialProduct);

      // Close the product form after successful creation.
      setShowAddForm(false);

      // Display a success message.
      setSuccess("Product added successfully!");

      // Retrieve the updated product list from Django.
      await fetchProducts();

    } catch (err) {

      // Display an error if the operation fails.
      setError(err.message);

    } finally {

      // Stop the saving indicator.
      setSaving(false);
    }
  };


  // ========================================================
  // FUNCTION 5: OPEN THE EDIT PRODUCT FORM
  // ========================================================

  // This function loads an existing product into the form.
  const handleEditProduct = (product) => {

    // Store the ID of the selected product.
    setEditingProduct(product.id);

    // Fill the form with the selected product's information.
    setNewProduct({
      name: product.name,

      // Use an empty string if the description is missing.
      description: product.description || "",

      category: product.category,
      price: product.price,
      stock_quantity: product.stock_quantity,

      // Use an empty string if size is missing.
      size: product.size || "",

      // Use an empty string if colour is missing.
      colour: product.colour || "",
    });

    // Display the form so the user can edit the product.
    setShowAddForm(true);

    // Clear old messages.
    setError("");
    setSuccess("");
  };


  // ========================================================
  // FUNCTION 6: UPDATE AN EXISTING PRODUCT
  // ========================================================

  // This function sends updated product information to Django.
  const handleUpdateProduct = async (e) => {

    // Prevent the browser from refreshing after submission.
    e.preventDefault();

    // Indicate that an update is in progress.
    setSaving(true);

    // Clear previous messages.
    setError("");
    setSuccess("");

    try {

      // Send a PUT request to the selected product endpoint.
      // The product ID identifies which record to update.
      const response = await fetch(
        `${API_URL}${editingProduct}/`,
        {
          method: "PUT",

          // Tell Django that the request body contains JSON.
          headers: {
            "Content-Type": "application/json",
            ...staffHeaders(),
          },

          // Send the updated product information.
          body: JSON.stringify({

            // Include the current form values.
            ...newProduct,

            // Convert price into a number.
            price: Number(newProduct.price),

            // Convert stock quantity into a number.
            stock_quantity: Number(newProduct.stock_quantity),
          }),
        }
      );

      // Stop if Django refused the change.
      checkStaffAccess(response);

      // Read the server response.
      const data = await response.json();

      // Check whether Django successfully updated the product.
      if (!response.ok) {
        throw new Error(JSON.stringify(data));
      }

      // Display a successful update message.
      setSuccess("Product updated successfully!");

      // Clear the selected product ID.
      setEditingProduct(null);

      // Reset the product form.
      setNewProduct(initialProduct);

      // Close the form.
      setShowAddForm(false);

      // Retrieve the latest product records.
      await fetchProducts();

    } catch (err) {

      // Display an error if the update fails.
      setError(err.message);

    } finally {

      // Stop the saving indicator.
      setSaving(false);
    }
  };


  // ========================================================
  // FUNCTION 7: DELETE A PRODUCT
  // ========================================================

  // This function deletes the selected product through Django.
  const handleDeleteProduct = async (product) => {

    // Ask the user to confirm the deletion.
    const confirmed = window.confirm(
      `Are you sure you want to delete "${product.name}"?`
    );

    // If the user clicks Cancel, stop the function.
    if (!confirmed) return;

    // Clear previous messages.
    setError("");
    setSuccess("");

    try {

      // Send a DELETE request to the selected product endpoint.
      // The product ID identifies the record to remove.
      const response = await fetch(
        `${API_URL}${product.id}/`,
        {
          method: "DELETE",
          headers: staffHeaders(),
        }
      );

      // Stop if Django refused the change.
      checkStaffAccess(response);

      // Check whether Django successfully deleted the product.
      if (!response.ok) {
        throw new Error("Unable to delete this product.");
      }

      // Display a successful deletion message.
      setSuccess("Product deleted successfully!");

      // Refresh the product list after deletion.
      await fetchProducts();

    } catch (err) {

      // Display an error if deletion fails.
      setError(err.message);
    }
  };


  // ========================================================
  // FUNCTION 8: CANCEL THE PRODUCT FORM
  // ========================================================

  // This function closes and resets the Add/Edit form.
  const handleCancelForm = () => {

    // Hide the product form.
    setShowAddForm(false);

    // Clear the selected editing product ID.
    setEditingProduct(null);

    // Reset the form values.
    setNewProduct(initialProduct);

    // Clear the error message.
    setError("");
  };


  // ========================================================
  // FUNCTION 9: FILTER PRODUCTS USING SEARCH
  // ========================================================

  // filter() creates a new array containing only products
  // whose names match the search text.
  //
  // toLowerCase() makes the search case-insensitive.
  // For example, "silk" can match "Silk Saree".
  const filteredProducts = products.filter((product) =>
    product.name.toLowerCase().includes(search.toLowerCase())
  );


  // ========================================================
  // FUNCTION 10: DETERMINE PRODUCT STOCK STATUS
  // ========================================================

  // If stock quantity is 10 or less, return "Low Stock".
  // Otherwise, return "In Stock".
  //
  // The ? : operator is called a ternary operator.
  const getProductStatus = (stock) =>
    stock <= 10 ? "Low Stock" : "In Stock";


  // ========================================================
  // FUNCTION 11: FORMAT PRODUCT PRICE
  // ========================================================

  // Convert the price to a number and display two decimal places.
  // Example: 150 becomes $150.00.
  const formatPrice = (price) =>
    `$${Number(price).toFixed(2)}`;


  // ========================================================
  // SMART INVENTORY ALERTS
  // Low stock follows the existing report threshold: 1–5 units.
  // Out of stock means exactly zero units.
  // ========================================================
  const outOfStockProducts = products.filter(
    (product) => Number(product.stock_quantity) === 0
  );

  const lowStockProducts = products.filter(
    (product) =>
      Number(product.stock_quantity) > 0 &&
      Number(product.stock_quantity) <= 5
  );

  const handleViewInventoryAlerts = () => {
    setActivePage("Inventory");
    fetchInventory();
  };

  // ========================================================
  // MAIN JSX USER INTERFACE
  // ========================================================

  // return() contains the JSX that React displays in the browser.
  // JSX combines JavaScript expressions and HTML-like elements.
  return (

    // Main container for the entire application.
    <div className="app">

      {/* ===================================================
          SIDEBAR
          Contains branding, navigation and administrator info.
      =================================================== */}

      <aside className="sidebar">

        {/* Boutique logo and branding. */}
        <div className="brand">
          <div className="brand-icon">K</div>
          <div>
            <h2>KESHU</h2>
            <span>BOUTIQUE COLLECTION</span>
          </div>
        </div>

        {/* Sidebar navigation heading. */}
        <p className="menu-label">MAIN MENU</p>

        {/* NAVIGATION MENU */}
        <nav>

          {/* map() creates a button for each menu item. */}
          {menuItems.map((item, index) => (
            <button
              // key helps React identify each item uniquely.
              key={item}

              // Apply the active CSS class to the selected page.
              className={
                activePage === item
                  ? "nav-item active"
                  : "nav-item"
              }

              // Update the active page when a menu item is clicked.
              
// Update the active page when a menu item is clicked.
onClick={() => {
  setActivePage(item);

  // Clear previous messages.
  setSuccess("");
  setError("");

  // Close and reset any open product form.
  handleCancelForm();

  // Load inventory data when Inventory is selected.
  if (item === "Inventory") {
    fetchInventory();
  }

  // Load registered customers when Customer Management is opened.
  if (item === "Customers") {
    setSelectedCustomer(null);
    fetchCustomers();
  }

  // Load supplier records when Supplier Management is opened.
  if (item === "Suppliers") {
    setSupplierSearch("");
    setShowSupplierForm(false);
    setSupplierError("");
    setSupplierSuccess("");
    fetchSuppliers("");
  }

  // Load live customer orders when Admin Order Management is opened.
  if (item === "Orders") {
    setOrdersSuccess("");
    fetchAdminOrders();
  }

  // Retrieve current database-backed analytics when Reports is opened.
  if (item === "Reports") {
    fetchReports();
  }
}}

            >
              <span>

                {/* Display an icon based on the menu item's index. */}
                {["⌂", "◇", "▦", "▤", "♙", "♧", "▥"][index]}

              </span>

              {/* Display the navigation item's name. */}
              {item}

            </button>
          ))}

        </nav>

        {/* ADMINISTRATOR PROFILE AT THE BOTTOM OF THE SIDEBAR. */}
       <div className="sidebar-bottom">
  <div className="profile-avatar">SA</div>
  <div>
    <strong>Administrator</strong>
    <span>System Manager</span>

    {/* Staff logout button */}
<button
  className="logout-btn"
  onClick={async () => {
    // Get the saved token.
    const token = sessionStorage.getItem("staffToken");

    // Revoke the token from Django.
    try {
      const response = await fetch(
        "http://127.0.0.1:8000/api/staff/logout/",
        {
          method: "POST",
          headers: {
            Authorization: `Token ${token}`,
          },
        }
      );

      if (response.ok || response.status === 401) {
        // Clear the token and return to login.
        sessionStorage.removeItem("staffToken");
        window.location.replace("/staff/login");
      } else {
        alert("Logout failed.");
      }
    } catch {
      alert("Unable to connect to the server.");
    }
  }}
>
  Logout
</button>
  </div>
</div>

</aside>


      {/* ===================================================
          MAIN CONTENT AREA
          Displays the currently selected application page.
      =================================================== */}

      <main className="main-content">

        {/* TOP HEADER */}
        <header className="topbar">

          <div>

            {/* Breadcrumb shows the current page location. */}
            <p className="breadcrumb">
              Keshu Boutique / {activePage}
            </p>

            {/* Page heading changes based on activePage state. */}
            <h1>{activePage}</h1>

          </div>

          {/* Header information on the right side. */}
          <div className="topbar-right">
            <span className="today">16 November 2026</span>
            <div className="notification">♧</div>
            <div className="user-avatar">SA</div>
          </div>

        </header>


        {/* =================================================
            DASHBOARD PAGE
        ================================================= */}

        {/* Only display the dashboard when Dashboard is selected. */}
        {activePage === "Dashboard" && (

          // Fragment groups multiple JSX elements without
          // creating an additional HTML container.
          <>
            {/* WELCOME SECTION */}
            <section className="welcome">
              <div>
                <h2>Welcome back, Administrator!</h2>
                <p>
                  Here's what's happening with your boutique today.
                </p>
              </div>

              <span className="welcome-icon">✦</span>
            </section>


            {/* =================================================
                DASHBOARD STATISTICS
            ================================================= */}

            <section className="stats-grid">

              {/* TOTAL PRODUCTS
                  This value comes from the Django API data
                  stored in the products state. */}
              <div className="stat-card">
                <span className="stat-icon purple">▦</span>
                <p>Total Products</p>
                <h2>{products.length}</h2>
                <small>Products in catalogue</small>
              </div>


              {/* TOTAL ORDERS
                  This is currently a hard-coded demonstration value.
                  It is not retrieved from the backend. */}
              <div className="stat-card">
                <span className="stat-icon green">▤</span>
                <p>Total Orders</p>
                <h2>86</h2>
                <small>Orders recorded</small>
              </div>


              {/* TOTAL CUSTOMERS
                  This is also a hard-coded demonstration value. */}
              <div className="stat-card">
                <span className="stat-icon orange">♙</span>
                <p>Total Customers</p>
                <h2>124</h2>
                <small>Registered customers</small>
              </div>


              {/* LOW STOCK ITEMS
                  filter() checks each product.
                  Products with 10 or fewer items are counted.
                  length returns the number of matching products. */}
              <div className="stat-card">
                <span className="stat-icon pink">!</span>
                <p>Low Stock Items</p>

                <h2>
                  {
                    products.filter(
                      (product) => product.stock_quantity <= 10
                    ).length
                  }
                </h2>

                <small>Require attention</small>
              </div>

            </section>


            {/* SMART INVENTORY ALERTS */}
            {(outOfStockProducts.length > 0 || lowStockProducts.length > 0) && (
              <section
                className="panel smart-inventory-alerts"
                style={{
                  marginTop: "22px",
                  borderLeft: "5px solid #c58b45",
                  background: "#fffaf3",
                }}
              >
                <div className="panel-heading">
                  <div>
                    <h3>Inventory Attention Required</h3>
                    <p>
                      Some products need restocking. Review the quantities below.
                    </p>
                  </div>
                  <button
                    type="button"
                    className="outline-button"
                    onClick={handleViewInventoryAlerts}
                  >
                    Open Inventory
                  </button>
                </div>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                    gap: "16px",
                    marginTop: "18px",
                  }}
                >
                  {outOfStockProducts.length > 0 && (
                    <div
                      style={{
                        padding: "15px",
                        borderRadius: "8px",
                        background: "#fff0ef",
                        border: "1px solid #f1c7c4",
                      }}
                    >
                      <strong style={{ color: "#a52a2a" }}>
                        Out of stock ({outOfStockProducts.length})
                      </strong>
                      <ul style={{ margin: "10px 0 0", paddingLeft: "20px" }}>
                        {outOfStockProducts.map((product) => (
                          <li key={product.id} style={{ marginBottom: "6px" }}>
                            {product.name} — 0 units
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {lowStockProducts.length > 0 && (
                    <div
                      style={{
                        padding: "15px",
                        borderRadius: "8px",
                        background: "#fff7e8",
                        border: "1px solid #f0d7a8",
                      }}
                    >
                      <strong style={{ color: "#8a5a13" }}>
                        Low stock ({lowStockProducts.length})
                      </strong>
                      <ul style={{ margin: "10px 0 0", paddingLeft: "20px" }}>
                        {lowStockProducts.map((product) => (
                          <li key={product.id} style={{ marginBottom: "6px" }}>
                            {product.name} — {product.stock_quantity} units left
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* =================================================
                DASHBOARD CONTENT
                Displays recent products and recent orders.
            ================================================= */}

            <section className="content-grid">

              {/* RECENT PRODUCTS PANEL */}
              <div className="panel product-panel">

                <div className="panel-heading">
                  <div>
                    <h3>Recent Products</h3>
                    <p>Overview of your boutique inventory</p>
                  </div>

                  {/* Navigate to the Products page when clicked. */}
                  <button
                    className="outline-button"
                    onClick={() => setActivePage("Products")}
                  >
                    View all
                  </button>

                </div>


                {/* PRODUCT SEARCH INPUT */}
                <input
                  className="search-input"
                  placeholder="Search products..."

                  // Display the current search state.
                  value={search}

                  // Update search state when the user types.
                  onChange={(e) => setSearch(e.target.value)}
                />


                {/* Conditional rendering:
                    1. Display loading while products are loading.
                    2. Display an error if a request failed.
                    3. Otherwise, display the product table. */}

                {loading ? (
                  <p>Loading products...</p>

                ) : error ? (
                  <p>{error}</p>

                ) : (

                  <div className="table-wrap">
                    <table>

                      {/* TABLE HEADINGS */}
                      <thead>
                        <tr>
                          <th>Product</th>
                          <th>Category</th>
                          <th>Stock</th>
                          <th>Price</th>
                          <th>Status</th>
                        </tr>
                      </thead>


                      {/* TABLE BODY */}
                      <tbody>

                        {/* Display up to four matching products.
                            slice(0, 4) limits the dashboard display.
                            map() creates a table row for each product. */}
                        {filteredProducts.slice(0, 4).map((product) => (

                          // Each product row uses its database ID as key.
                          <tr key={product.id}>

                            <td>
                              <strong>{product.name}</strong>
                            </td>

                            <td>{product.category}</td>

                            <td>{product.stock_quantity}</td>

                            {/* Display the formatted price. */}
                            <td>{formatPrice(product.price)}</td>

                            {/* Display stock status using a CSS class. */}
                            <td>
                              <span
                                className={
                                  product.stock_quantity <= 10
                                    ? "status low"
                                    : "status good"
                                }
                              >
                                {getProductStatus(product.stock_quantity)}
                              </span>
                            </td>

                          </tr>
                        ))}

                      </tbody>
                    </table>
                  </div>
                )}

              </div>


              {/* RECENT ORDERS PANEL */}
              <div className="panel orders-panel">

                <div className="panel-heading">
                  <div>
                    <h3>Recent Orders</h3>
                    <p>Latest customer orders</p>
                  </div>

                  {/* Navigate to the Orders page. */}
                  <button
                    className="outline-button"
                    onClick={() => setActivePage("Orders")}
                  >
                    View all
                  </button>
                </div>


                {/* Display the sample order records.
                    map() creates an order item for each object. */}
                {orders.map((order) => (

                  <div className="order-item" key={order.id}>

                    <div>
                      <strong>{order.customer}</strong>

                      <span>
                        {order.id} · {order.date}
                      </span>
                    </div>

                    <div className="order-right">
                      <strong>{order.amount}</strong>

                      <span className="order-status">
                        {order.status}
                      </span>
                    </div>

                  </div>
                ))}

              </div>

            </section>


            {/* DASHBOARD FOOTER */}
            <footer>
              © 2026 Keshu Boutique Collection. All rights reserved.
            </footer>

          </>
        )}


        {/* =================================================
            PRODUCT MANAGEMENT PAGE
        ================================================= */}

        {/* Display this section only when Products is selected. */}
        {activePage === "Products" && (

          <section className="panel product-panel">

            {/* PRODUCT MANAGEMENT HEADER */}
            <div className="panel-heading">

              <div>
                <h3>Product Management</h3>
                <p>Manage your boutique products and stock</p>
              </div>


              {/* ADD PRODUCT BUTTON */}
              <button
                className="outline-button"

                // Toggle the visibility of the product form.
                onClick={() => {

                  // If the form is open, close and reset it.
                  if (showAddForm) {
                    handleCancelForm();

                  } else {

                    // Prepare a new blank product form.
                    setEditingProduct(null);
                    setNewProduct(initialProduct);

                    // Show the form.
                    setShowAddForm(true);

                    // Clear previous messages.
                    setError("");
                    setSuccess("");
                  }
                }}
              >

                {/* Change the button text depending on form visibility. */}
                {showAddForm ? "Cancel" : "+ Add Product"}

              </button>

            </div>


            {/* SUCCESS MESSAGE */}
            {/* && displays the paragraph only when success is not empty. */}
            {success && (
              <p style={{ color: "green", margin: "15px 0" }}>
                {success}
              </p>
            )}


            {/* ERROR MESSAGE */}
            {error && (
              <p style={{ color: "red", margin: "15px 0" }}>
                {error}
              </p>
            )}


            {/* =================================================
                ADD / EDIT PRODUCT FORM
            ================================================= */}

            {/* Display the form only when showAddForm is true. */}
            {showAddForm && (

              <form

                // Decide which function handles submission.
                // If editingProduct has an ID, update the record.
                // Otherwise, create a new product.
                onSubmit={
                  editingProduct
                    ? handleUpdateProduct
                    : handleAddProduct
                }

                // Inline CSS controls the form layout.
                style={{
                  display: "grid",
                  gap: "15px",
                  padding: "20px 0",
                }}
              >

                {/* Form heading changes between Add and Edit. */}
                <h3>
                  {editingProduct ? "Edit Product" : "Add New Product"}
                </h3>


                {/* PRODUCT NAME FIELD */}
                <label>
                  Product Name

                  <input
                    className="search-input"
                    name="name"

                    // Connect the input to React state.
                    value={newProduct.name}

                    // Update state when the user types.
                    onChange={handleInputChange}

                    // Browser requires this field to be completed.
                    required
                  />
                </label>


                {/* PRODUCT DESCRIPTION FIELD */}
                <label>
                  Description

                  <textarea
                    className="search-input"
                    name="description"
                    value={newProduct.description}
                    onChange={handleInputChange}
                    rows="3"
                  />
                </label>


                {/* PRODUCT CATEGORY FIELD */}
                <label>
                  Category

                  <select
                    className="search-input"
                    name="category"
                    value={newProduct.category}
                    onChange={handleInputChange}
                    required
                  >
                    {/* Available product categories. */}
                    <option value="Traditional Wear">Traditional Wear</option>
                    <option value="Sarees">Sarees</option>
                    <option value="Festival Wear">Festival Wear</option>
                    <option value="Accessories">Accessories</option>
                    <option value="Modern Wear">Modern Wear</option>
                  </select>
                </label>


                {/* PRODUCT PRICE FIELD */}
                <label>
                  Price ($)

                  <input
                    className="search-input"

                    // number input accepts numeric values.
                    type="number"

                    name="price"

                    // Prevent negative price values in the browser.
                    min="0"

                    // Allow prices with two decimal places.
                    step="0.01"

                    value={newProduct.price}
                    onChange={handleInputChange}
                    required
                  />
                </label>


                {/* STOCK QUANTITY FIELD */}
                <label>
                  Stock Quantity

                  <input
                    className="search-input"
                    type="number"
                    name="stock_quantity"

                    // Stock quantity cannot be negative through this input.
                    min="0"

                    value={newProduct.stock_quantity}
                    onChange={handleInputChange}
                    required
                  />
                </label>


                {/* PRODUCT SIZE FIELD */}
                <label>
                  Size

                  <input
                    className="search-input"
                    name="size"
                    placeholder="e.g. S, M, L, XL"
                    value={newProduct.size}
                    onChange={handleInputChange}
                  />
                </label>


                {/* PRODUCT COLOUR FIELD */}
                <label>
                  Colour

                  <input
                    className="search-input"
                    name="colour"
                    placeholder="e.g. Maroon"
                    value={newProduct.colour}
                    onChange={handleInputChange}
                  />
                </label>


                {/* FORM ACTION BUTTONS */}
                <div style={{ display: "flex", gap: "10px" }}>

                  {/* SUBMIT BUTTON */}
                  <button
                    type="submit"
                    className="outline-button"

                    // Disable the button while saving is in progress.
                    disabled={saving}
                  >

                    {/* Change button text based on saving/editing state. */}
                    {saving
                      ? "Saving..."
                      : editingProduct
                        ? "Save Changes"
                        : "Save Product"}

                  </button>


                  {/* CANCEL BUTTON */}
                  <button
                    type="button"
                    className="outline-button"

                    // Close and reset the form.
                    onClick={handleCancelForm}
                  >
                    Cancel
                  </button>

                </div>

              </form>
            )}


            {/* =================================================
                PRODUCT SEARCH
            ================================================= */}

            {/* Controlled search field for filtering products. */}
            <input
              className="search-input"
              placeholder="Search products..."

              // Display the current search text.
              value={search}

              // Update the search state as the user types.
              onChange={(e) => setSearch(e.target.value)}
            />


            {/* =================================================
                PRODUCT TABLE
            ================================================= */}

            {/* Display loading while the API request is running. */}
            {loading ? (
              <p>Loading products...</p>

            ) : (

              <div className="table-wrap">
                <table>

                  {/* TABLE HEADINGS */}
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>Category</th>
                      <th>Stock</th>
                      <th>Price</th>
                      <th>Size</th>
                      <th>Colour</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>


                  {/* TABLE BODY */}
                  <tbody>

                    {/* Loop through every product matching the search. */}
                    {filteredProducts.map((product) => (

                      // Database product ID is used as the unique key.
                      <tr key={product.id}>

                        {/* PRODUCT DETAILS */}
                        <td>
                          <strong>{product.name}</strong>
                        </td>

                        <td>{product.category}</td>

                        <td>{product.stock_quantity}</td>

                        <td>{formatPrice(product.price)}</td>

                        {/* Display a dash if size is empty. */}
                        <td>{product.size || "-"}</td>

                        {/* Display a dash if colour is empty. */}
                        <td>{product.colour || "-"}</td>


                        {/* PRODUCT STOCK STATUS */}
                        <td>
                          <span
                            className={
                              product.stock_quantity <= 10
                                ? "status low"
                                : "status good"
                            }
                          >
                            {getProductStatus(product.stock_quantity)}
                          </span>
                        </td>


                        {/* PRODUCT ACTIONS */}
                        <td>

                          <div
                            style={{
                              display: "flex",
                              gap: "8px",
                              alignItems: "center",
                            }}
                          >

                            {/* EDIT PRODUCT BUTTON */}
                            <button
                              type="button"
                              className="outline-button"

                              // Pass the selected product to the edit function.
                              onClick={() => handleEditProduct(product)}

                              style={{
                                padding: "6px 10px",
                                cursor: "pointer",
                              }}
                            >
                              Edit
                            </button>


                            {/* DELETE PRODUCT BUTTON */}
                            <button
                              type="button"

                              // Pass the selected product to the delete function.
                              onClick={() => handleDeleteProduct(product)}

                              style={{
                                padding: "6px 10px",
                                border: "none",
                                borderRadius: "6px",
                                background: "#f8e1e1",
                                color: "#a52a2a",
                                cursor: "pointer",
                              }}
                            >
                              Delete
                            </button>

                          </div>

                        </td>

                      </tr>
                    ))}

                  </tbody>
                </table>
              </div>
            )}


            {/* EMPTY SEARCH RESULT MESSAGE */}
            {/* Display this message if loading has finished
                and there are no products matching the search. */}
            {!loading && filteredProducts.length === 0 && (
              <p>No products found.</p>
            )}

          </section>
        )}


{/* =================================================
    INVENTORY MANAGEMENT PAGE
================================================= */}

{activePage === "Inventory" && (
  <section className="inventory-page">

    <div className="panel">
      <h2>Inventory Overview</h2>
      <p>Monitor product quantities and stock availability.</p>

      {inventoryLoading && <p>Loading inventory...</p>}
      {inventoryError && <p className="error">{inventoryError}</p>}
      {inventorySuccess && <p>{inventorySuccess}</p>}

      <button
        className="outline-button"
        onClick={fetchInventory}
        disabled={inventoryLoading}
      >
        Refresh Inventory
      </button>
    </div>

    <section className="stats-grid">
      <div className="stat-card">
        <p>Total Products</p>
        <h2>{inventorySummary.total_products}</h2>
      </div>

      <div className="stat-card">
        <p>Total Stock Units</p>
        <h2>{inventorySummary.total_stock_units}</h2>
      </div>

      <div className="stat-card">
        <p>Low Stock Products</p>
        <h2>{inventorySummary.low_stock_count}</h2>
      </div>

      <div className="stat-card">
        <p>Out of Stock</p>
        <h2>{inventorySummary.out_of_stock_count}</h2>
      </div>
    </section>

    <section className="panel">
      <h2>Product Stock Details</h2>

      <input
        className="search-input"
        type="text"
        placeholder="Search inventory..."
        value={inventorySearch}
        onChange={(e) => setInventorySearch(e.target.value)}
      />

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Product</th>
              <th>Category</th>
              <th>Current Stock</th>
              <th>Stock Status</th>
              <th>New Quantity</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {products
              .filter((product) =>
                product.name.toLowerCase().includes(
                  inventorySearch.toLowerCase()
                )
              )
              .map((product) => (
                <tr key={product.id}>
                  {/* Display the product details returned by Django. */}
                  <td>{product.name}</td>
                  <td>{product.category}</td>
                  <td>{product.stock_quantity}</td>

                  {/* Show the current stock availability. */}
                  <td>
                    {product.stock_quantity === 0
                      ? "Out of Stock"
                      : product.stock_quantity <= 5
                      ? "Low Stock"
                      : "In Stock"}
                  </td>

                  {/* Allow staff to enter a new stock quantity. */}
                  <td>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      aria-label={`New stock quantity for ${product.name}`}
                      value={
                        inventoryStockDrafts[product.id] ??
                        product.stock_quantity
                      }
                      onChange={(event) =>
                        setInventoryStockDrafts((previous) => ({
                          ...previous,
                          [product.id]: event.target.value,
                        }))
                      }
                      style={{ width: "100px", padding: "8px" }}
                    />
                  </td>

                  {/* Save the entered quantity through the Django API. */}
                  <td>
                    <button
                      type="button"
                      className="outline-button"
                      disabled={updatingStockId === product.id}
                      onClick={() =>
                        updateProductStock(
                          product.id,
                          inventoryStockDrafts[product.id] ??
                            product.stock_quantity
                        )
                      }
                    >
                      {updatingStockId === product.id
                        ? "Updating..."
                        : "Update Stock"}
                    </button>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </section>

  </section>
)}


{/* =================================================
    CUSTOMER MANAGEMENT PAGE
================================================= */}

{activePage === "Customers" && (
  <section className="panel customer-management">
    <div className="panel-heading">
      <div>
        <h3>Customer Management</h3>
        <p>View and search customers registered with Keshu Boutique.</p>
      </div>

      <button
        type="button"
        className="outline-button"
        onClick={fetchCustomers}
        disabled={customerLoading}
      >
        {customerLoading ? "Refreshing..." : "Refresh Customers"}
      </button>
    </div>

    <div className="stats-grid" style={{ margin: "20px 0" }}>
      <div className="stat-card">
        <span className="stat-icon orange">♙</span>
        <p>Total Customers</p>
        <h2>{customers.length}</h2>
        <small>Matching registered customers</small>
      </div>
      <div className="stat-card">
        <span className="stat-icon green">✓</span>
        <p>Active Accounts</p>
        <h2>{customers.filter((customer) => customer.is_active).length}</h2>
        <small>Accounts currently active</small>
      </div>
      <div className="stat-card">
        <span className="stat-icon pink">!</span>
        <p>Inactive Accounts</p>
        <h2>{customers.filter((customer) => !customer.is_active).length}</h2>
        <small>Accounts currently inactive</small>
      </div>
    </div>

    <label
      htmlFor="customer-search"
      style={{ display: "block", marginBottom: "8px", fontWeight: 600 }}
    >
      Search customers
    </label>
    <input
      id="customer-search"
      className="search-input"
      type="search"
      placeholder="Search by name, username or email..."
      value={customerSearch}
      onChange={(event) => setCustomerSearch(event.target.value)}
      onKeyDown={(event) => {
        if (event.key === "Enter") {
          fetchCustomers();
        }
      }}
    />
    <button
      type="button"
      className="outline-button"
      style={{ margin: "10px 0 20px" }}
      onClick={fetchCustomers}
      disabled={customerLoading}
    >
      Search
    </button>

    {customerError && (
      <p role="alert" style={{ color: "#b42318", margin: "12px 0" }}>
        {customerError}
      </p>
    )}
    {customerSuccess && (
      <p role="status" style={{ color: "#237a45", margin: "12px 0" }}>
        {customerSuccess}
      </p>
    )}

    {customerLoading ? (
      <p>Loading customers...</p>
    ) : (
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Customer</th>
              <th>Username</th>
              <th>Email</th>
              <th>Registration Date</th>
              <th>Account Status</th>
              <th>Details</th>
              <th>Account Action</th>
            </tr>
          </thead>
          <tbody>
            {customers.map((customer) => (
              <tr key={customer.id}>
                <td>
                  <strong>
                    {customer.full_name ||
                      `${customer.first_name || ""} ${customer.last_name || ""}`.trim() ||
                      customer.username}
                  </strong>
                </td>
                <td>{customer.username}</td>
                <td>{customer.email || "Not provided"}</td>
                <td>
                  {customer.date_joined
                    ? new Date(customer.date_joined).toLocaleDateString()
                    : "Not available"}
                </td>
                <td>
                  <span className={customer.is_active ? "status good" : "status low"}>
                    {customer.is_active ? "Active" : "Inactive"}
                  </span>
                </td>
                <td>
                  <button
                    type="button"
                    className="outline-button"
                    onClick={() =>
                      setSelectedCustomer(
                        selectedCustomer?.id === customer.id ? null : customer
                      )
                    }
                  >
                    {selectedCustomer?.id === customer.id ? "Hide Details" : "View Details"}
                  </button>
                </td>
                <td>
                  <button
                    type="button"
                    className="outline-button"
                    disabled={customerUpdatingId === customer.id}
                    onClick={() => updateCustomerStatus(customer)}
                  >
                    {customerUpdatingId === customer.id
                      ? "Updating..."
                      : customer.is_active
                        ? "Deactivate"
                        : "Activate"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {!customers.length && !customerError && (
          <p style={{ padding: "18px 0" }}>No customers found.</p>
        )}
      </div>
    )}

    {selectedCustomer && (
      <div
        className="panel"
        style={{ marginTop: "24px", background: "#faf8f5" }}
      >
        <div className="panel-heading">
          <div>
            <h3>Customer Details</h3>
            <p>Customer ID: {selectedCustomer.id}</p>
          </div>
          <button
            type="button"
            className="outline-button"
            onClick={() => setSelectedCustomer(null)}
          >
            Close
          </button>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
            gap: "18px",
            marginTop: "18px",
          }}
        >
          <div>
            <small>Full Name</small>
            <p><strong>{selectedCustomer.full_name || selectedCustomer.username}</strong></p>
          </div>
          <div>
            <small>Username</small>
            <p><strong>{selectedCustomer.username}</strong></p>
          </div>
          <div>
            <small>Email Address</small>
            <p><strong>{selectedCustomer.email || "Not provided"}</strong></p>
          </div>
          <div>
            <small>Registration Date</small>
            <p>
              <strong>
                {selectedCustomer.date_joined
                  ? new Date(selectedCustomer.date_joined).toLocaleString()
                  : "Not available"}
              </strong>
            </p>
          </div>
          <div>
            <small>Account Status</small>
            <p>
              <strong>{selectedCustomer.is_active ? "Active" : "Inactive"}</strong>
            </p>
            <button
              type="button"
              className="outline-button"
              disabled={customerUpdatingId === selectedCustomer.id}
              onClick={() => updateCustomerStatus(selectedCustomer)}
            >
              {customerUpdatingId === selectedCustomer.id
                ? "Updating..."
                : selectedCustomer.is_active
                  ? "Deactivate Account"
                  : "Activate Account"}
            </button>
          </div>
        </div>
      </div>
    )}
  </section>
)}


{/* =================================================
    SUPPLIER MANAGEMENT PAGE
================================================= */}

{activePage === "Suppliers" && (
  <section className="panel supplier-management">
    <div className="panel-heading">
      <div>
        <h3>Supplier Management</h3>
        <p>Manage supplier details and contact information.</p>
      </div>

      <button
        type="button"
        className="outline-button"
        onClick={() => {
          if (showSupplierForm) {
            resetSupplierForm();
          } else {
            setEditingSupplierId(null);
            setSupplierForm({
              supplier_name: "",
              contact_person: "",
              email: "",
              phone: "",
              address: "",
              products_supplied: "",
              is_active: true,
            });
            setShowSupplierForm(true);
            setSupplierError("");
            setSupplierSuccess("");
          }
        }}
      >
        {showSupplierForm ? "Cancel" : "+ Add Supplier"}
      </button>
    </div>

    {supplierSuccess && (
      <p role="status" style={{ color: "#237a45", margin: "12px 0" }}>
        {supplierSuccess}
      </p>
    )}

    {supplierError && (
      <p role="alert" style={{ color: "#b42318", margin: "12px 0" }}>
        {supplierError}
      </p>
    )}

    {showSupplierForm && (
      <form
        onSubmit={saveSupplier}
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: "15px",
          padding: "20px 0",
        }}
      >
        <h3 style={{ gridColumn: "1 / -1", margin: 0 }}>
          {editingSupplierId ? "Edit Supplier" : "Add New Supplier"}
        </h3>

        <label>
          Supplier Name *
          <input
            className="search-input"
            name="supplier_name"
            value={supplierForm.supplier_name}
            onChange={(event) =>
              setSupplierForm({ ...supplierForm, supplier_name: event.target.value })
            }
            required
          />
        </label>

        <label>
          Contact Person
          <input
            className="search-input"
            name="contact_person"
            value={supplierForm.contact_person}
            onChange={(event) =>
              setSupplierForm({ ...supplierForm, contact_person: event.target.value })
            }
          />
        </label>

        <label>
          Email
          <input
            className="search-input"
            type="email"
            name="email"
            value={supplierForm.email}
            onChange={(event) =>
              setSupplierForm({ ...supplierForm, email: event.target.value })
            }
          />
        </label>

        <label>
          Phone
          <input
            className="search-input"
            name="phone"
            value={supplierForm.phone}
            onChange={(event) =>
              setSupplierForm({ ...supplierForm, phone: event.target.value })
            }
          />
        </label>

        <label>
          Products Supplied
          <input
            className="search-input"
            name="products_supplied"
            placeholder="e.g. Dresses, Fabrics, Accessories"
            value={supplierForm.products_supplied}
            onChange={(event) =>
              setSupplierForm({ ...supplierForm, products_supplied: event.target.value })
            }
          />
        </label>

        <label>
          Address
          <textarea
            className="search-input"
            name="address"
            rows="3"
            value={supplierForm.address}
            onChange={(event) =>
              setSupplierForm({ ...supplierForm, address: event.target.value })
            }
          />
        </label>

        {editingSupplierId !== null && (
          <label style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <input
              type="checkbox"
              checked={supplierForm.is_active}
              onChange={(event) =>
                setSupplierForm({ ...supplierForm, is_active: event.target.checked })
              }
            />
            Supplier is active
          </label>
        )}

        <div style={{ gridColumn: "1 / -1", display: "flex", gap: "10px" }}>
          <button
            type="submit"
            className="outline-button"
            disabled={supplierSaving}
          >
            {supplierSaving
              ? "Saving..."
              : editingSupplierId
                ? "Update Supplier"
                : "Save Supplier"}
          </button>
          <button
            type="button"
            className="outline-button"
            onClick={resetSupplierForm}
          >
            Cancel
          </button>
        </div>
      </form>
    )}

    <div style={{ display: "flex", gap: "10px", margin: "18px 0" }}>
      <input
        className="search-input"
        type="search"
        placeholder="Search suppliers by name, contact, email or phone..."
        value={supplierSearch}
        onChange={(event) => setSupplierSearch(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter") fetchSuppliers(supplierSearch);
        }}
      />
      <button
        type="button"
        className="outline-button"
        onClick={() => fetchSuppliers(supplierSearch)}
        disabled={supplierLoading}
      >
        Search
      </button>
    </div>

    <div className="panel-heading">
      <h3>Suppliers ({suppliers.length})</h3>
      <button
        type="button"
        className="outline-button"
        onClick={() => fetchSuppliers(supplierSearch)}
        disabled={supplierLoading}
      >
        {supplierLoading ? "Refreshing..." : "Refresh"}
      </button>
    </div>

    {supplierLoading ? (
      <p>Loading suppliers...</p>
    ) : (
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Supplier Name</th>
              <th>Contact Person</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Products Supplied</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {suppliers.map((supplier) => (
              <tr key={supplier.id}>
                <td><strong>{supplier.supplier_name}</strong></td>
                <td>{supplier.contact_person || "—"}</td>
                <td>{supplier.email || "—"}</td>
                <td>{supplier.phone || "—"}</td>
                <td>{supplier.products_supplied || "—"}</td>
                <td>
                  <span className={supplier.is_active ? "status good" : "status low"}>
                    {supplier.is_active ? "Active" : "Inactive"}
                  </span>
                </td>
                <td>
                  <div style={{ display: "flex", gap: "7px", flexWrap: "wrap" }}>
                    <button
                      type="button"
                      className="outline-button"
                      onClick={() => editSupplier(supplier)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="outline-button"
                      onClick={() => toggleSupplierStatus(supplier)}
                    >
                      {supplier.is_active ? "Deactivate" : "Activate"}
                    </button>
                    <button
                      type="button"
                      className="outline-button"
                      style={{ color: "#a52a2a", background: "#f8e1e1" }}
                      onClick={() => deleteSupplier(supplier)}
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {suppliers.length === 0 && !supplierError && (
          <p style={{ padding: "18px 0" }}>No suppliers found.</p>
        )}
      </div>
    )}
  </section>
)}

        {/* =================================================
            REPORTS AND ANALYTICS PAGE
        ================================================= */}
        {activePage === "Reports" && (
          <section className="reports-page" style={{ display: "grid", gap: "22px" }}>
            <div className="panel">
              <div className="panel-heading">
                <div>
                  <h3>Reports and Analytics</h3>
                  <p>Live business, sales, inventory and product performance from your database.</p>
                </div>
                <button
                  type="button"
                  className="outline-button"
                  onClick={fetchReports}
                  disabled={reportsLoading}
                >
                  {reportsLoading ? "Refreshing..." : "Refresh Reports"}
                </button>
              </div>

              {reportsError && (
                <p role="alert" style={{ color: "#b42318", marginTop: "14px" }}>
                  {reportsError}
                </p>
              )}
              {reportsLoading && !reports && <p>Loading reports from the database...</p>}
              {!reportsLoading && !reports && !reportsError && (
                <p>Open Reports to load the latest analytics.</p>
              )}
            </div>

            {reports && (
              <>
                {/* Business overview */}
                <section>
                  <h3 style={{ margin: "0 0 14px" }}>Business Overview</h3>
                  <div className="stats-grid">
                    {[
                      { label: "Total Products", value: reports.business_overview?.total_products ?? 0, note: "Products in catalogue", icon: "◇" },
                      { label: "Total Customers", value: reports.business_overview?.total_customers ?? 0, note: "Registered customers", icon: "♙" },
                      { label: "Total Suppliers", value: reports.business_overview?.total_suppliers ?? 0, note: `${reports.business_overview?.active_suppliers ?? 0} active suppliers`, icon: "♧" },
                      { label: "Total Orders", value: reports.business_overview?.total_orders ?? 0, note: "Orders recorded", icon: "▤" },
                    ].map((item) => (
                      <div className="stat-card" key={item.label}>
                        <span className="stat-icon purple">{item.icon}</span>
                        <p>{item.label}</p>
                        <h2>{Number(item.value).toLocaleString("en-AU")}</h2>
                        <small>{item.note}</small>
                      </div>
                    ))}
                  </div>
                </section>

                {/* Sales summary */}
                <section>
                  <h3 style={{ margin: "0 0 14px" }}>Sales Summary</h3>
                  <div className="stats-grid">
                    <div className="stat-card">
                      <span className="stat-icon green">✓</span>
                      <p>Delivered Orders</p>
                      <h2>{reports.sales_summary?.delivered_orders ?? 0}</h2>
                      <small>Successfully delivered orders</small>
                    </div>
                    <div className="stat-card">
                      <span className="stat-icon green">$</span>
                      <p>Delivered Revenue</p>
                      <h2>{formatReportCurrency(reports.sales_summary?.delivered_revenue)}</h2>
                      <small>Revenue from delivered orders</small>
                    </div>
                    <div className="stat-card">
                      <span className="stat-icon orange">Σ</span>
                      <p>Non-cancelled Order Value</p>
                      <h2>{formatReportCurrency(reports.sales_summary?.non_cancelled_order_value)}</h2>
                      <small>Order value excluding cancelled orders</small>
                    </div>
                  </div>
                </section>

                {/* Inventory summary */}
                <section>
                  <h3 style={{ margin: "0 0 14px" }}>Inventory Summary</h3>
                  <div className="stats-grid">
                    <div className="stat-card">
                      <p>Total Products</p>
                      <h2>{reports.inventory_summary?.total_products ?? 0}</h2>
                    </div>
                    <div className="stat-card">
                      <p>Total Stock Units</p>
                      <h2>{reports.inventory_summary?.total_stock_units ?? 0}</h2>
                    </div>
                    <div className="stat-card">
                      <p>Low Stock Products</p>
                      <h2>{reports.inventory_summary?.low_stock_count ?? 0}</h2>
                      <small>Between 1 and 5 units</small>
                    </div>
                    <div className="stat-card">
                      <p>Out of Stock</p>
                      <h2>{reports.inventory_summary?.out_of_stock_count ?? 0}</h2>
                    </div>
                  </div>
                </section>

                {/* Order status breakdown */}
                <section className="panel">
                  <h3>Order Status Breakdown</h3>
                  <p style={{ color: "#777", marginTop: "4px" }}>Current number of orders in each status.</p>
                  {Array.isArray(reports.order_status) && reports.order_status.length > 0 ? (
                    <div style={{ display: "grid", gap: "14px", marginTop: "20px" }}>
                      {reports.order_status.map((item, index) => {
                        const count = Number(item.count ?? item.order_count ?? 0);
                        const total = Math.max(...reports.order_status.map((row) => Number(row.count ?? row.order_count ?? 0)), 1);
                        return (
                          <div key={item.status || index}>
                            <div style={{ display: "flex", justifyContent: "space-between", gap: "12px", marginBottom: "6px" }}>
                              <strong>{item.status || "Unknown"}</strong>
                              <span>{count}</span>
                            </div>
                            <div style={{ height: "10px", background: "#eee8e2", borderRadius: "20px", overflow: "hidden" }}>
                              <div style={{ height: "100%", width: `${(count / total) * 100}%`, background: "#9b7b62", borderRadius: "20px" }} />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p style={{ marginTop: "16px" }}>No order status data is available yet.</p>
                  )}
                </section>

                {/* Monthly delivered sales */}
                <section className="panel">
                  <h3>Monthly Delivered Sales</h3>
                  <p style={{ color: "#777", marginTop: "4px" }}>Delivered order count and revenue for the reporting period.</p>
                  {Array.isArray(reports.monthly_sales) && reports.monthly_sales.length > 0 ? (
                    <div className="table-wrap" style={{ marginTop: "16px" }}>
                      <table>
                        <thead>
                          <tr><th>Month</th><th>Delivered Orders</th><th>Revenue</th></tr>
                        </thead>
                        <tbody>
                          {reports.monthly_sales.map((item, index) => (
                            <tr key={item.month || index}>
                              <td>{item.month || "—"}</td>
                              <td>{item.order_count ?? 0}</td>
                              <td>{formatReportCurrency(item.revenue)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <p style={{ marginTop: "16px" }}>No delivered sales have been recorded for this period.</p>
                  )}
                </section>

                {/* Best-selling products */}
                <section className="panel">
                  <h3>Top Five Best-Selling Products</h3>
                  <p style={{ color: "#777", marginTop: "4px" }}>Ranked by quantities sold in delivered orders.</p>
                  {Array.isArray(reports.best_selling_products) && reports.best_selling_products.length > 0 ? (
                    <div className="table-wrap" style={{ marginTop: "16px" }}>
                      <table>
                        <thead>
                          <tr><th>Rank</th><th>Product</th><th>Quantity Sold</th><th>Revenue</th></tr>
                        </thead>
                        <tbody>
                          {reports.best_selling_products.map((item, index) => (
                            <tr key={item.product_id || item.product__id || item.product_name || index}>
                              <td>{index + 1}</td>
                              <td><strong>{item.product_name || item.name || item.product__name || "Product"}</strong></td>
                              <td>{item.quantity_sold ?? item.total_quantity ?? item.quantity ?? 0}</td>
                              <td>{formatReportCurrency(item.revenue ?? item.total_revenue)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <p style={{ marginTop: "16px" }}>No delivered product sales are available yet.</p>
                  )}
                </section>

                <p style={{ color: "#777", fontSize: "13px", margin: "0 2px 18px" }}>
                  Note: Delivered revenue and best-selling products are calculated from delivered orders. Non-cancelled order value includes all orders except cancelled orders.
                </p>
              </>
            )}
          </section>
        )}

        {/* =================================================
            ADMINISTRATOR ORDER MANAGEMENT
        ================================================= */}
        {activePage === "Orders" && (
          <section className="panel">
            <div className="panel-heading">
              <div>
                <h3>Admin Order Management</h3>
                <p>View customer orders and update their fulfilment status.</p>
              </div>
              <button type="button" className="outline-button" onClick={fetchAdminOrders} disabled={ordersLoading}>
                {ordersLoading ? "Refreshing..." : "Refresh Orders"}
              </button>
            </div>
            {ordersError && <p role="alert" style={{ color: "#b42318", margin: "14px 0" }}>{ordersError}</p>}
            {ordersSuccess && <p role="status" style={{ color: "#247a45", margin: "14px 0" }}>{ordersSuccess}</p>}
            {ordersLoading ? <p>Loading customer orders...</p> : adminOrders.length === 0 ? (
              <p style={{ marginTop: "18px" }}>No customer orders were found.</p>
            ) : (
              <div className="table-wrap" style={{ marginTop: "18px" }}>
                <table>
                  <thead>
                    <tr><th>Order</th><th>Customer</th><th>Date</th><th>Items</th><th>Total</th><th>Current Status</th><th>New Status</th><th>Action</th></tr>
                  </thead>
                  <tbody>
                    {adminOrders.map((order) => {
                      const customer = order.customer;
                      const customerName = customer && typeof customer === "object"
                        ? (customer.full_name || customer.username || [customer.first_name, customer.last_name].filter(Boolean).join(" ") || customer.email || `Customer #${customer.id || ""}`)
                        : (order.customer_name || order.customer_username || (customer ? `Customer #${customer}` : "Customer"));
                      const items = order.items || order.order_items || [];
                      return (
                        <tr key={order.id}>
                          <td><strong>#{order.id}</strong></td>
                          <td>{customerName}</td>
                          <td>{order.created_at ? new Date(order.created_at).toLocaleDateString("en-AU") : "—"}</td>
                          <td>{Array.isArray(items) && items.length ? items.map((item, index) => (
                            <div key={item.id || index}>{item.product_name || item.product?.name || item.product?.title || `Product ${item.product || ""}`} × {item.quantity}</div>
                          )) : "—"}</td>
                          <td>{formatReportCurrency(order.total_amount)}</td>
                          <td><span className="order-status">{order.status || "Unknown"}</span></td>
                          <td>
                            <select className="search-input" aria-label={`New status for order ${order.id}`}
                              value={orderStatusDrafts[order.id] ?? order.status ?? "Pending"}
                              onChange={(event) => setOrderStatusDrafts((previous) => ({ ...previous, [order.id]: event.target.value }))}
                              style={{ minWidth: "145px" }}>
                              {ORDER_STATUSES.map((option) => <option key={option} value={option}>{option}</option>)}
                            </select>
                          </td>
                          <td>
                            <button type="button" className="outline-button"
                              disabled={updatingOrderId === order.id || (orderStatusDrafts[order.id] ?? order.status) === order.status}
                              onClick={() => updateAdminOrderStatus(order)}>
                              {updatingOrderId === order.id ? "Updating..." : "Save"}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
            <p style={{ color: "#777", fontSize: "13px", marginTop: "14px" }}>
              Updating an order changes its status in the database. Reports count delivered sales only when an order is marked Delivered.
            </p>
          </section>
        )}

      </main>

    </div>
  );
}


// ========================================================
// EXPORT COMPONENT
// ========================================================

// ========================================================
// MAIN APPLICATION ROUTING
// ========================================================

// App is the main component loaded by main.jsx.
// React Router decides which page to display based on the URL.
function App() {
  return (
    <Routes>
      {/* Customer-facing homepage. */}
      <Route path="/" element={<Home />} />
      
      {/* Staff login page. Both paths are supported because the homepage
          currently links to /admin/login while logout returns to /staff/login. */}
      <Route path="/staff/login" element={<StaffLogin />} />
      <Route path="/admin/login" element={<StaffLogin />} />
      {/* Customer-facing product catalogue. */}
      <Route path="/shop" element={<Shop />} />

      {/* Customer shopping cart. */}
      <Route path="/cart" element={<Cart />} />

      {/* Logged-in customers can view their own order history. */}
      <Route path="/my-orders" element={<MyOrders />} />
      <Route path="/my-orders/:id" element={<OrderDetails />} />
      <Route path="/register" element={<Register />} />
      <Route path="/login" element={<Login />} />

      {/* Privacy notice for customers. */}
      <Route path="/privacy" element={<Privacy />} />

      {/* Redirect users who have not logged in. */}
      {/* Redirect users who have not logged in. */}
<Route
  path="/admin/dashboard"
  element={
    sessionStorage.getItem("staffToken")
      ? <AdminDashboard />
      : <Navigate to="/staff/login" replace />
  }
/>
      

      {/* Send unknown addresses back to the homepage. */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

// Export App so main.jsx can load the application and its routes.
export default App;
