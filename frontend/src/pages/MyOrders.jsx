
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../AuthContext";
import "./MyOrders.css";

const ORDERS_API = "http://127.0.0.1:8000/api/orders/";

function formatDate(value) {
  if (!value) return "Date unavailable";

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? "Date unavailable"
    : date.toLocaleDateString("en-AU", {
        day: "numeric",
        month: "long",
        year: "numeric",
      });
}

function formatMoney(value) {
  return new Intl.NumberFormat("en-AU", {
    style: "currency",
    currency: "AUD",
  }).format(Number(value) || 0);
}

function MyOrders() {
  const { token, isAuthenticated } = useAuth();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchOrders = useCallback(async () => {
    if (!token) {
      setOrders([]);
      setLoading(false);
      setError("Please log in to view your orders.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch(ORDERS_API, {
        method: "GET",
        headers: {
          Authorization: `Token ${token}`,
        },
      });

      if (response.status === 401) {
        throw new Error(
          "Your session has expired. Please log in again."
        );
      }

      if (!response.ok) {
        throw new Error("Unable to load your orders. Please try again.");
      }

      const data = await response.json();
      setOrders(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const getStatusClass = (status) => {
    const value = (status || "Pending").toLowerCase();
    return `order-status status-${value}`;
  };

  if (!isAuthenticated) {
    return (
      <div className="my-orders-page">
        <div className="orders-message">
          <h2>Please log in</h2>
          <p>You need to log in to view your order history.</p>

          <Link to="/login" className="orders-button">
            Customer Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <main className="my-orders-page">

      {/* Page heading and navigation buttons */}
      <div className="my-orders-header">
        <div>
          <p className="orders-eyebrow">
            KESHU BOUTIQUE COLLECTION
          </p>

          <h1>My Orders</h1>

          <p>
            View your purchases and track your order status.
          </p>
        </div>

        <div className="orders-header-actions">

          <Link to="/" className="orders-home-button">
            ← Return to Home
          </Link>

          <button
            className="orders-refresh-button"
            onClick={fetchOrders}
            disabled={loading}
          >
            {loading ? "Refreshing..." : "Refresh Orders"}
          </button>

        </div>
      </div>

      {/* Loading message */}
      {loading && (
        <div className="orders-message">
          Loading your orders...
        </div>
      )}

      {/* Error message */}
      {!loading && error && (
        <div className="orders-error">
          {error}

          <button onClick={fetchOrders}>
            Try again
          </button>
        </div>
      )}

      {/* Empty order history */}
      {!loading && !error && orders.length === 0 && (
        <div className="orders-message">
          <h2>No orders yet</h2>

          <p>
            Your purchases will appear here after checkout.
          </p>

          <Link to="/shop" className="orders-button">
            Start Shopping
          </Link>
        </div>
      )}

      {/* Customer order list */}
      {!loading && !error && orders.length > 0 && (
        <div className="orders-list">

          {orders.map((order) => (
            <article
              className="customer-order-card"
              key={order.id}
            >

              {/* Order number and status */}
              <div className="customer-order-top">
                <div>
                  <h2>Order #{order.id}</h2>
                  <p>{formatDate(order.created_at)}</p>
                </div>

                <span className={getStatusClass(order.status)}>
                  {order.status || "Pending"}
                </span>
              </div>

              {/* Ordered products */}
              <div className="customer-order-items">

                {(order.items || []).map((item, index) => {
                  const productName =
                    item.product_name ||
                    `Product ${index + 1}`;

                  return (
                    <div
                      className="customer-order-item"
                      key={item.id || index}
                    >
                      <div>
                        <strong>{productName}</strong>

                        <p>
                          Quantity: {item.quantity}
                        </p>
                      </div>

                      <strong>
                        {formatMoney(
                          Number(item.price || 0) *
                          Number(item.quantity || 0)
                        )}
                      </strong>
                    </div>
                  );
                })}

              </div>

              {/* Order total */}
              <div className="customer-order-total">
                <span>Order Total</span>

                <strong>
                  {formatMoney(order.total_amount)}
                </strong>
              </div>

              {/* Individual order details link */}
              <div className="order-details-link-container">
                <Link
                  to={`/my-orders/${order.id}`}
                  className="order-details-link"
                >
                  View Order Details →
                </Link>
              </div>

              {/* Order status message */}
              <p className="customer-order-note">
                {order.status === "Delivered"
                  ? "Your order has been delivered. Thank you for shopping with us!"
                  : order.status === "Cancelled"
                  ? "This order has been cancelled."
                  : "We will update your order status as it progresses."}
              </p>

            </article>
          ))}

        </div>
      )}

    </main>
  );
}

export default MyOrders;
