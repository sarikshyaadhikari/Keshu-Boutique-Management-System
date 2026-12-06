import { useState } from "react";
import "./Orders.css";

function Orders() {
    const initialOrders = [
  {
    id: "ORD-1111",
    customer: "Anisha Gurung",
    items: 3,
    total: 210,
    status: "Processing",
    date: "30 Nov 2027"
  },
  {
    id: "ORD-1023",
    customer: "Riya Thapa",
    items: 2,
    total: 90,
    status: "Confirmed",
    date: "30 Nov 2027"
  },
  {
    id: "ORD-1022",
    customer: "Priya Sharma",
    items: 1,
    total: 120,
    status: "Confirmed",
    date: "30 Nov 2027"
  },
  {
    id: "ORD-1021",
    customer: "Suman Karki",
    items: 4,
    total: 300,
    status: "Ready",
    date: "30 Nov 2027"
  },
  {
    id: "ORD-1020",
    customer: "Nisha Rai",
    items: 2,
    total: 80,
    status: "Cancelled",
    date: "30 Nov 2027"
  }
];
const [orders, setOrders] = useState(initialOrders);

const [search, setSearch] = useState("");

const [status, setStatus] = useState("All Statuses");

const [currentPage, setCurrentPage] = useState(1);

const [showOrderForm, setShowOrderForm] = useState(false);

const [selectedOrder, setSelectedOrder] = useState(null);
const filteredOrders = orders.filter((order) => {
  const matchesSearch =
    order.customer.toLowerCase().includes(search.toLowerCase()) ||
    order.id.toLowerCase().includes(search.toLowerCase());

  const matchesStatus =
    status === "All Statuses" ||
    order.status === status;

  return matchesSearch && matchesStatus;
  });
  const ordersPerPage = 5;


const totalPages = Math.max(
  1, Math.ceil(filteredOrders.length / ordersPerPage)
);

const startIndex = (currentPage - 1) * ordersPerPage;

const displayedOrders = filteredOrders.slice(
  startIndex,
  startIndex + ordersPerPage
);
  return (
    <section className="panel orders-page">
      <h2>Order Management</h2>
      <p>Manage and track customer orders.</p>
      <div className="orders-filters">

  <input
    type="text"
    placeholder="Search orders..."
    value={search}
    onChange={(e) => {
      setSearch(e.target.value);
      setCurrentPage(1);
    }}
  />

  <select
    value={status}
    onChange={(e) => {
      setStatus(e.target.value);
      setCurrentPage(1);
    }}
  >
    <option>All Statuses</option>
    <option>Processing</option>
    <option>Confirmed</option>
    <option>Ready</option>
    <option>Cancelled</option>
  </select>

  <button
    className="new-order-button"
    onClick={() => setShowOrderForm(true)}
  >
    + New Order
  </button>
  <div className="orders-table-wrapper">
  <table className="orders-table">

    <thead>
      <tr>
        <th>Order ID</th>
        <th>Customer</th>
        <th>Items</th>
        <th>Total</th>
        <th>Status</th>
        <th>Date</th>
      </tr>
    </thead>

    <tbody>
      {displayedOrders.map((order) => (
        <tr key={order.id}>
          <td>{order.id}</td>
          <td>{order.customer}</td>
          <td>{order.items}</td>
          <td>${order.total.toFixed(2)}</td>
          <td>
            <span className={
              "order-status " + order.status.toLowerCase()
            }>
              {order.status}
            </span>
          </td>
          <td>{order.date}</td>
         
        </tr>
      ))}
    </tbody>

  </table>
</div>

</div>
    </section>
  );

}
export default Orders;