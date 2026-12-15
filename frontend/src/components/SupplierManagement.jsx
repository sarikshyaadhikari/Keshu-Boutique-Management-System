/*
=========================================================
KESHU BOUTIQUE COLLECTION
SUPPLIER MANAGEMENT COMPONENT
=========================================================

Purpose:
This component allows staff to manage supplier records.

Features:
1. Display suppliers.
2. Search suppliers.
3. Add a supplier.
4. Edit supplier details.
5. Activate or deactivate suppliers.
6. Delete suppliers.

Backend API:
GET/POST    /api/suppliers/
GET/PUT     /api/suppliers/<id>/
PATCH       /api/suppliers/<id>/status/
DELETE      /api/suppliers/<id>/
=========================================================
*/

import { useEffect, useState } from "react";
import "./SupplierManagement.css";

// Django supplier API address.
const SUPPLIER_API = "http://127.0.0.1:8000/api/suppliers/";

// Empty supplier form.
const emptySupplier = {
  supplier_name: "",
  contact_person: "",
  email: "",
  phone: "",
  address: "",
  products_supplied: "",
  is_active: true,
};

function SupplierManagement({ staffHeaders, checkStaffAccess }) {
  // Stores the supplier records returned by Django.
  const [suppliers, setSuppliers] = useState([]);

  // Stores the search input.
  const [search, setSearch] = useState("");

  // Stores the supplier currently being added or edited.
  const [formData, setFormData] = useState(emptySupplier);

  // Stores the ID of the supplier being edited.
  const [editingId, setEditingId] = useState(null);

  // Controls whether the supplier form is visible.
  const [showForm, setShowForm] = useState(false);

  // Tracks loading and error/success messages.
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Fetch suppliers from Django.
  const fetchSuppliers = async (searchValue = search) => {
    setLoading(true);
    setError("");

    try {
      const url = new URL(SUPPLIER_API);
      if (searchValue.trim()) {
        url.searchParams.set("search", searchValue.trim());
      }

      const response = await fetch(url, {
        headers: staffHeaders(),
      });

      checkStaffAccess(response);

      if (!response.ok) {
        throw new Error("Unable to load suppliers.");
      }

      const data = await response.json();
      setSuppliers(Array.isArray(data) ? data : data.results || []);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  // Load suppliers when this component first opens.
  useEffect(() => {
    fetchSuppliers("");
    // The page loads its supplier list when mounted.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update form values when a user types.
  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // Open a blank form for a new supplier.
  const handleAdd = () => {
    setEditingId(null);
    setFormData(emptySupplier);
    setShowForm(true);
    setError("");
    setSuccess("");
  };

  // Open the form with existing supplier information.
  const handleEdit = (supplier) => {
    setEditingId(supplier.id);

    setFormData({
      supplier_name: supplier.supplier_name || "",
      contact_person: supplier.contact_person || "",
      email: supplier.email || "",
      phone: supplier.phone || "",
      address: supplier.address || "",
      products_supplied: supplier.products_supplied || "",
      is_active: supplier.is_active,
    });

    setShowForm(true);
    setError("");
    setSuccess("");
  };

  // Close the form and reset its fields.
  const handleCancel = () => {
    setShowForm(false);
    setEditingId(null);
    setFormData(emptySupplier);
  };

  // Add a new supplier or update an existing supplier.
  const handleSubmit = async (event) => {
    event.preventDefault();

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const isEditing = editingId !== null;

      const url = isEditing
        ? `${SUPPLIER_API}${editingId}/`
        : SUPPLIER_API;

      const response = await fetch(url, {
        method: isEditing ? "PUT" : "POST",
        headers: {
          ...staffHeaders(),
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      checkStaffAccess(response);

      if (!response.ok) {
        const errorData = await response.json();

        const message =
          typeof errorData === "object"
            ? Object.entries(errorData)
                .map(([field, messages]) => {
                  const detail = Array.isArray(messages)
                    ? messages.join(", ")
                    : messages;

                  return `${field}: ${detail}`;
                })
                .join(" | ")
            : "Unable to save supplier.";

        throw new Error(message || "Unable to save supplier.");
      }

      setSuccess(
        isEditing
          ? "Supplier updated successfully."
          : "Supplier added successfully."
      );

      handleCancel();
      await fetchSuppliers("");
    } catch (err) {
      setError(err.message || "Unable to save supplier.");
    } finally {
      setSaving(false);
    }
  };

  // Activate or deactivate a supplier.
  const handleStatusChange = async (supplier) => {
    const newStatus = !supplier.is_active;

    setError("");
    setSuccess("");

    try {
      const response = await fetch(
        `${SUPPLIER_API}${supplier.id}/status/`,
        {
          method: "PATCH",
          headers: {
            ...staffHeaders(),
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            is_active: newStatus,
          }),
        }
      );

      checkStaffAccess(response);

      if (!response.ok) {
        throw new Error("Unable to update supplier status.");
      }

      setSuccess(
        newStatus
          ? "Supplier activated successfully."
          : "Supplier deactivated successfully."
      );

      await fetchSuppliers();
    } catch (err) {
      setError(err.message || "Unable to update supplier status.");
    }
  };

  // Delete a supplier after confirmation.
  const handleDelete = async (supplier) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${supplier.supplier_name}?`
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      const response = await fetch(
        `${SUPPLIER_API}${supplier.id}/`,
        {
          method: "DELETE",
          headers: staffHeaders(),
        }
      );

      checkStaffAccess(response);

      if (!response.ok) {
        throw new Error("Unable to delete supplier.");
      }

      setSuccess("Supplier deleted successfully.");
      await fetchSuppliers();
    } catch (err) {
      setError(err.message || "Unable to delete supplier.");
    }
  };

  // Search suppliers using the backend search endpoint.
  const handleSearch = (event) => {
    const value = event.target.value;
    setSearch(value);
    fetchSuppliers(value);
  };

  return (
    <section className="supplier-management">

      {/* Page heading and add button. */}
      <div className="supplier-header">
        <div>
          <h2>Supplier Management</h2>
          <p>Manage your boutique suppliers and their contact details.</p>
        </div>

        <button
          type="button"
          className="supplier-primary-button"
          onClick={handleAdd}
        >
          + Add Supplier
        </button>
      </div>

      {/* Success and error messages. */}
      {success && (
        <p className="supplier-success" role="status">
          {success}
        </p>
      )}

      {error && (
        <p className="supplier-error" role="alert">
          {error}
        </p>
      )}

      {/* Add and edit supplier form. */}
      {showForm && (
        <div className="supplier-form-panel">
          <h3>{editingId ? "Edit Supplier" : "Add New Supplier"}</h3>

          <form onSubmit={handleSubmit}>
            <div className="supplier-form-grid">

              <label>
                Supplier Name *
                <input
                  type="text"
                  name="supplier_name"
                  value={formData.supplier_name}
                  onChange={handleChange}
                  required
                />
              </label>

              <label>
                Contact Person
                <input
                  type="text"
                  name="contact_person"
                  value={formData.contact_person}
                  onChange={handleChange}
                />
              </label>

              <label>
                Email
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                />
              </label>

              <label>
                Phone
                <input
                  type="text"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                />
              </label>

              <label>
                Products Supplied
                <input
                  type="text"
                  name="products_supplied"
                  value={formData.products_supplied}
                  onChange={handleChange}
                  placeholder="e.g. Dresses, Fabrics, Accessories"
                />
              </label>

              <label>
                Address
                <textarea
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  rows="3"
                />
              </label>

            </div>

            {editingId !== null && (
              <label className="supplier-active-checkbox">
                <input
                  type="checkbox"
                  name="is_active"
                  checked={formData.is_active}
                  onChange={handleChange}
                />
                Supplier is active
              </label>
            )}

            <div className="supplier-form-actions">
              <button
                type="submit"
                className="supplier-primary-button"
                disabled={saving}
              >
                {saving
                  ? "Saving..."
                  : editingId
                    ? "Update Supplier"
                    : "Save Supplier"}
              </button>

              <button
                type="button"
                className="supplier-secondary-button"
                onClick={handleCancel}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Supplier search field. */}
      <div className="supplier-search-area">
        <input
          type="search"
          value={search}
          onChange={handleSearch}
          placeholder="Search by supplier, contact person, email or phone..."
          aria-label="Search suppliers"
        />
      </div>

      {/* Supplier list. */}
      <div className="supplier-table-panel">
        <div className="supplier-table-heading">
          <h3>Suppliers</h3>
          <span>{suppliers.length} supplier(s)</span>
        </div>

        {loading ? (
          <p className="supplier-empty">Loading suppliers...</p>
        ) : suppliers.length === 0 ? (
          <p className="supplier-empty">No suppliers found.</p>
        ) : (
          <div className="supplier-table-wrapper">
            <table className="supplier-table">
              <thead>
                <tr>
                  <th>Supplier</th>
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
                    <td>{supplier.supplier_name}</td>
                    <td>{supplier.contact_person || "—"}</td>
                    <td>{supplier.email || "—"}</td>
                    <td>{supplier.phone || "—"}</td>
                    <td>{supplier.products_supplied || "—"}</td>

                    <td>
                      <span
                        className={
                          supplier.is_active
                            ? "supplier-status active"
                            : "supplier-status inactive"
                        }
                      >
                        {supplier.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td>
                      <div className="supplier-actions">
                        <button
                          type="button"
                          onClick={() => handleEdit(supplier)}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => handleStatusChange(supplier)}
                        >
                          {supplier.is_active ? "Deactivate" : "Activate"}
                        </button>

                        <button
                          type="button"
                          className="supplier-delete-button"
                          onClick={() => handleDelete(supplier)}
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
      </div>
    </section>
  );
}

export default SupplierManagement;