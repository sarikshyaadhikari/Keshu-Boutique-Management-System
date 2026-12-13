
import { useState } from "react";
import "./Customers.css";

const initialCustomers = [
  { id: 1, name: "Anisha Gurung", contact: "0425190705", email: "anisha@example.com", orders: 5, status: "Active" },
  { id: 2, name: "Riya Thapa", contact: "0425190705", email: "riya@example.com", orders: 3, status: "Active" },
  { id: 3, name: "Suman Karki", contact: "0425190705", email: "suman@example.com", orders: 8, status: "Active" },
  { id: 4, name: "Priya Sharma", contact: "0425190705", email: "priya@example.com", orders: 4, status: "Active" },
  { id: 5, name: "Nisha Rai", contact: "0425190705", email: "nisha@example.com", orders: 3, status: "Active" },
];

const emptyForm = {
  name: "",
  contact: "",
  email: "",
  status: "Active",
};

export default function Customers() {
  const [customers, setCustomers] = useState(initialCustomers);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [page, setPage] = useState(1);

  const pageSize = 5;

  const filteredCustomers = customers.filter((customer) =>
    `${customer.name} ${customer.contact} ${customer.email}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const totalPages = Math.max(
    1, Math.ceil(filteredCustomers.length / pageSize)
  );

  const currentPage = Math.min(page, totalPages);

  const visibleCustomers = filteredCustomers.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  function addCustomer() {
    setEditingId(null);
    setForm({ ...emptyForm });
    setShowForm(true);
  }

  function editCustomer(customer) {
    setEditingId(customer.id);
    setForm({
      name: customer.name,
      contact: customer.contact,
      email: customer.email,
      status: customer.status,
    });
    setShowForm(true);
  }

  function saveCustomer(e) {
    e.preventDefault();

    if (editingId !== null) {
      setCustomers((previous) =>
        previous.map((customer) =>
          customer.id === editingId
            ? { ...customer, ...form }
            : customer
        )
      );
    } else {
      setCustomers((previous) => [
        ...previous,
        {
          id: Date.now(),
          ...form,
          orders: 0,
        },
      ]);
    }

    setShowForm(false);
  }

  function deleteCustomer(id) {
    if (window.confirm("Delete this customer?")) {
      setCustomers((previous) =>
        previous.filter((customer) => customer.id !== id)
      );
    }
  }

  return (
    <div className="customers-page">
      <div className="customer-heading">
        <h1>Customer Management</h1>
        <p>Edit or manage customer information</p>
      </div>

      <div className="customer-toolbar">
        <input
          type="search"
          placeholder="Search Customers"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />

        <button className="customer-add" onClick={addCustomer}>
          + Add Customer
        </button>
      </div>

      <div className="customer-table-wrapper">
        <table className="customer-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Contact</th>
              <th>Email</th>
              <th>Total Orders</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {visibleCustomers.map((customer) => (
              <tr key={customer.id}>
                <td>{customer.name}</td>
                <td>{customer.contact}</td>
                <td>{customer.email}</td>
                <td>{customer.orders}</td>
                <td>
                  <span className={`customer-status ${customer.status.toLowerCase()}`}>
                    {customer.status}
                  </span>
                </td>
                <td>
                  <button
                    className="customer-action"
                    onClick={() => editCustomer(customer)}
                    title="Edit customer"
                  >
                    ✎
                  </button>

                  <button
                    className="customer-action customer-delete"
                    onClick={() => deleteCustomer(customer.id)}
                    title="Delete customer"
                  >
                    🗑
                  </button>
                </td>
              </tr>
            ))}

            {visibleCustomers.length === 0 && (
              <tr>
                <td colSpan="6">No customers found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="customer-pagination">
        <div>
          {Array.from({ length: totalPages }, (_, index) => (
            <button
              key={index}
              className={currentPage === index + 1 ? "selected" : ""}
              onClick={() => setPage(index + 1)}
            >
              {index + 1}
            </button>
          ))}
        </div>

        <span>
          Showing {filteredCustomers.length ? (currentPage - 1) * pageSize + 1 : 0}
          –{Math.min(currentPage * pageSize, filteredCustomers.length)}
          {" "}of {filteredCustomers.length} customers
        </span>
      </div>

      {showForm && (
        <div className="customer-modal">
          <form className="customer-form" onSubmit={saveCustomer}>
            <h2>
              {editingId !== null ? "Edit Customer" : "Add Customer"}
            </h2>

            <label>Full Name</label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />

            <label>Contact Number</label>
            <input
              type="tel"
              required
              value={form.contact}
              onChange={(e) => setForm({ ...form, contact: e.target.value })}
            />

            <label>Email</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />

            <label>Status</label>
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
            >
              <option>Active</option>
              <option>Inactive</option>
            </select>

            <div className="customer-form-actions">
              <button type="button" onClick={() => setShowForm(false)}>
                Cancel
              </button>
              <button type="submit" className="customer-add">
                Save Customer
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
