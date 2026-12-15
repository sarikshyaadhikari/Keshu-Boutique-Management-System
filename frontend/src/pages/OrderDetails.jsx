
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useAuth } from "../AuthContext";
import "./OrderDetails.css";

const API_URL = "http://127.0.0.1:8000/api/orders/";

const ORDER_STEPS = [
  {
    status: "Pending",
    title: "Order Received",
    description: "We have received your order.",
  },
  {
    status: "Confirmed",
    title: "Order Confirmed",
    description: "Your order has been confirmed.",
  },
  {
    status: "Processing",
    title: "Processing",
    description: "Your items are being prepared.",
  },
  {
    status: "Shipped",
    title: "Shipped",
    description: "Your order has been dispatched.",
  },
  {
    status: "Delivered",
    title: "Delivered",
    description: "Your order has been delivered.",
  },
];

function formatDate(value) {
  if (!value) return "Date unavailable";

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? "Date unavailable"
    : date.toLocaleString("en-AU", {
        day: "numeric",
        month: "long",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
}

function formatMoney(value) {
  return new Intl.NumberFormat("en-AU", {
    style: "currency",
    currency: "AUD",
  }).format(Number(value) || 0);
}

function OrderTracking({ status }) {
  const currentIndex = ORDER_STEPS.findIndex(
    (step) => step.status === status
  );

  if (status === "Cancelled") {
    return (
      <div className="tracking-cancelled">
        <span className="tracking-cancelled-icon">!</span>
        <div>
          <h3>Order Cancelled</h3>
          <p>This order has been cancelled.</p>
        </div>
      </div>
    );
  }

  if (currentIndex === -1) {
    return (
      <p className="tracking-unavailable">
        Tracking information is currently unavailable.
      </p>
    );
  }

  return (
    <section className="tracking-section">
      <h3>Track Your Order</h3>
      <p className="tracking-intro">
        Follow your order as it moves through each stage.
      </p>

      <div className="tracking-timeline">
        {ORDER_STEPS.map((step, index) => {
          const completed = index < currentIndex;
          const current = index === currentIndex;
          const upcoming = index > currentIndex;

          return (
            <div
              className={`tracking-step
                ${completed ? "completed" : ""}
                ${current ? "current" : ""}
                ${upcoming ? "upcoming" : ""}`}
              key={step.status}
            >
              <div className="tracking-marker-column">
                <div className="tracking-marker">
                  {completed ? "✓" : index + 1}
                </div>

                {index !== ORDER_STEPS.length - 1 && (
                  <div className="tracking-line" />
                )}
              </div>

              <div className="tracking-step-content">
                <div className="tracking-step-heading">
                  <h4>{step.title}</h4>

                  {current && (
                    <span className="tracking-current-label">
                      Current status
                    </span>
                  )}

                  {completed && (
                    <span className="tracking-completed-label">
                      Completed
                    </span>
                  )}
                </div>

                <p>{step.description}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function OrderDetails() {
  const { id } = useParams();
  const { token, isAuthenticated } = useAuth();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token || !isAuthenticated) {
      setLoading(false);
      setError("Please log in to view your order.");
      return;
    }

    const fetchOrder = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(`${API_URL}${id}/`, {
          headers: {
            Authorization: `Token ${token}`,
          },
        });

        if (response.status === 401) {
          throw new Error(
            "Your session has expired. Please log in again."
          );
        }

        if (response.status === 404) {
          throw new Error(
            "This order could not be found or does not belong to your account."
          );
        }

        if (!response.ok) {
          throw new Error("Unable to load order details.");
        }

        const data = await response.json();
        setOrder(data);
      } catch (err) {
        setError(err.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [id, token, isAuthenticated]);

  if (!isAuthenticated) {
    return (
      <main className="order-details-page">
        <div className="details-message">
          <h2>Please log in</h2>
          <p>You need to log in to view order details.</p>
          <Link to="/login" className="details-button">
            Customer Login
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="order-details-page">
      <div className="order-details-header">
        <p className="details-eyebrow">
          KESHU BOUTIQUE COLLECTION
        </p>

        <h1>Order Details</h1>

        <p>Review your purchase and track its progress.</p>
      </div>

      {loading && (
        <div className="details-message">
          Loading order details...
        </div>
      )}

      {!loading && error && (
        <div className="details-error">
          <h2>Unable to display order</h2>
          <p>{error}</p>
          <Link to="/my-orders" className="details-button">
            Back to My Orders
          </Link>
        </div>
      )}

      {!loading && !error && order && (
        <section className="order-details-card">

          {/* Order number and current status */}
          <div className="details-top">
            <div>
              <p className="details-label">ORDER NUMBER</p>
              <h2>#{order.id}</h2>
            </div>

            <span
              className={`details-status status-${(
                order.status || ""
              ).toLowerCase()}`}
            >
              {order.status}
            </span>
          </div>

          {/* Order dates */}
          <div className="details-information">
            <div>
              <span>Order placed</span>
              <strong>{formatDate(order.created_at)}</strong>
            </div>

            <div>
              <span>Last updated</span>
              <strong>{formatDate(order.updated_at)}</strong>
            </div>
          </div>

          <div className="details-divider" />

          {/* Order tracking timeline */}
          <OrderTracking status={order.status} />

          <div className="details-divider" />

          {/* Products in the order */}
          <h3>Items in your order</h3>

          <div className="details-items">
            {(order.items || []).map((item) => (
              <div className="details-item" key={item.id}>
                <div>
                  <strong>{item.product_name}</strong>
                  <p>Quantity: {item.quantity}</p>
                  <p>Unit price: {formatMoney(item.price)}</p>
                </div>

                <strong>
                  {formatMoney(
                    Number(item.price) * Number(item.quantity)
                  )}
                </strong>
              </div>
            ))}
          </div>

          {/* Order total */}
          <div className="details-total">
            <span>Total amount</span>
            <strong>{formatMoney(order.total_amount)}</strong>
          </div>

          {/* Customer message */}
          <div className="details-status-message">
            {order.status === "Delivered"
              ? "Your order has been delivered. Thank you for shopping with Keshu Boutique!"
              : order.status === "Cancelled"
              ? "This order has been cancelled."
              : "Your order is progressing through our fulfilment process. Check back for updates."}
          </div>

          <Link to="/my-orders" className="details-back-link">
            ← Back to My Orders
          </Link>
        </section>
      )}
    </main>
  );
}

export default OrderDetails;
