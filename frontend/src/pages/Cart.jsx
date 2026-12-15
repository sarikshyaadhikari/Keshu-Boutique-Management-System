
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../CartContext';
import { useAuth } from '../AuthContext';
import CustomerMenu from '../components/CustomerMenu';
import './Cart.css';

const ORDERS_API_URL = 'http://127.0.0.1:8000/api/orders/';

function Cart() {
  const navigate = useNavigate();

  const {
    cart,
    cartCount,
    subtotal,
    increaseQuantity,
    decreaseQuantity,
    removeFromCart,
    clearCart,
  } = useCart();

  // Get the logged-in customer's authentication token.
  const { token, isAuthenticated } = useAuth();

  // Checkout loading, error and success states.
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [completedOrder, setCompletedOrder] = useState(null);

  // Place the customer's order.
  const handleCheckout = async () => {
    setError('');

    // A customer must log in before placing an order.
    if (!isAuthenticated || !token) {
      navigate('/login', {
        state: { from: '/cart' },
      });
      return;
    }

    if (cart.length === 0) {
      setError('Your shopping cart is empty.');
      return;
    }

    setLoading(true);

    try {
      // Prepare the product IDs and quantities for Django.
      const orderItems = cart.map((item) => ({
        product: item.id,
        quantity: item.quantity,
      }));

      // Send the order to the Django backend.
      const response = await fetch(ORDERS_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Token ${token}`,
        },
        body: JSON.stringify({
          items: orderItems,
        }),
      });

      // Read the response returned by Django.
      const data = await response.json();

      // Handle unsuccessful requests.
      if (!response.ok) {
        const errorMessage =
          data.error ||
          data.detail ||
          data.message ||
          'Unable to place your order. Please try again.';

        throw new Error(errorMessage);
      }

      // Save the successful order response.
      setCompletedOrder(data);

      // Empty the shopping cart only after successful checkout.
      clearCart();

    } catch (err) {
      setError(
        err.message ||
        'Something went wrong while placing your order.'
      );
    } finally {
      setLoading(false);
    }
  };

  // Show order confirmation after successful checkout.
  if (completedOrder) {
    return (
      <div className="cart-page">

        <header className="cart-header">
          <Link to="/" className="cart-logo">
            KESHU <span>BOUTIQUE</span>
          </Link>

          <nav>
            <Link to="/">Home</Link>
            <Link to="/shop">Shop</Link>
            <CustomerMenu />
          </nav>
        </header>

        <main className="cart-container">
          <div className="empty-cart">
            <h2>Thank you for your order!</h2>

            <p>
              Your order has been successfully placed.
            </p>

            <p>
              <strong>Order Number:</strong>{' '}
              {completedOrder.id ?? 'Confirmed'}
            </p>

            <p>
              <strong>Order Status:</strong>{' '}
              {completedOrder.status || 'Pending'}
            </p>

            <p>
              <strong>Order Total:</strong>{' '}
              ${Number(completedOrder.total_amount ?? subtotal).toFixed(2)}
            </p>

            <Link to="/shop" className="continue-shopping">
              Continue Shopping
            </Link>
          </div>
        </main>

        <footer className="cart-footer">
          © {new Date().getFullYear()} Keshu Boutique Collection.
          All rights reserved.{' '}
          <Link to="/privacy" className="footer-link">
            Privacy Notice
          </Link>
        </footer>

      </div>
    );
  }

  return (
    <div className="cart-page">

      <header className="cart-header">
        <Link to="/" className="cart-logo">
          KESHU <span>BOUTIQUE</span>
        </Link>

        <nav>
          <Link to="/">Home</Link>
          <Link to="/shop">Shop</Link>
          <CustomerMenu />
          <Link to="/cart">
            Cart ({cartCount})
          </Link>
        </nav>
      </header>

      <section className="cart-banner">
        <p>KESHU BOUTIQUE COLLECTION</p>
        <h1>Your Shopping Cart</h1>
        <span>
          Review your selected pieces before checkout.
        </span>
      </section>

      <main className="cart-container">

        {cart.length === 0 ? (
          <div className="empty-cart">
            <h2>Your cart is empty</h2>
            <p>You haven't added any products yet.</p>

            <Link to="/shop" className="continue-shopping">
              Explore Collection
            </Link>
          </div>
        ) : (
          <>
            <div className="cart-heading">
              <h2>Your Items</h2>

              <button onClick={clearCart}>
                Clear Cart
              </button>
            </div>

            <div className="cart-items">

              {cart.map((item) => (
                <article
                  className="cart-item"
                  key={item.id}
                >

                  <div className="cart-item-image">
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.name}
                      />
                    ) : (
                      <div className="cart-placeholder">
                        <span>K</span>
                        <p>KESHU COLLECTION</p>
                      </div>
                    )}
                  </div>

                  <div className="cart-item-info">

                    <p className="cart-category">
                      {item.category}
                    </p>

                    <h3>{item.name}</h3>

                    <p>
                      Colour: {item.colour || 'Not specified'}
                    </p>

                    <p>
                      Size: {item.size || 'Not specified'}
                    </p>

                    <strong>
                      ${Number(item.price).toFixed(2)}
                    </strong>

                    <div className="quantity-controls">

                      <button
                        onClick={() => decreaseQuantity(item.id)}
                        disabled={loading}
                      >
                        −
                      </button>

                      <span>{item.quantity}</span>

                      <button
                        onClick={() => increaseQuantity(item.id)}
                        disabled={
                          loading ||
                          item.quantity >= item.stock_quantity
                        }
                      >
                        +
                      </button>

                    </div>

                    <button
                      className="remove-item"
                      onClick={() => removeFromCart(item.id)}
                      disabled={loading}
                    >
                      Remove
                    </button>

                  </div>

                  <div className="cart-item-total">
                    $
                    {(
                      Number(item.price) * item.quantity
                    ).toFixed(2)}
                  </div>

                </article>
              ))}

            </div>

            <div className="cart-summary">

              <h2>Order Summary</h2>

              <div>
                <span>Total Items</span>
                <span>{cartCount}</span>
              </div>

              <div>
                <span>Subtotal</span>
                <strong>
                  ${subtotal.toFixed(2)}
                </strong>
              </div>

              <p>
                Delivery costs will be confirmed at checkout.
              </p>

              {error && (
                <p
                  role="alert"
                  style={{
                    color: '#b42318',
                    margin: '12px 0',
                  }}
                >
                  {error}
                </p>
              )}

              {!isAuthenticated && (
                <p>
                  Please log in before placing your order.
                </p>
              )}

              <button
                className="checkout-button"
                onClick={handleCheckout}
                disabled={loading || cart.length === 0}
              >
                {loading
                  ? 'Placing Order...'
                  : 'Place Order'}
              </button>

              <Link
                to="/shop"
                className="back-to-shop"
              >
                Continue Shopping
              </Link>

            </div>
          </>
        )}

      </main>

      <footer className="cart-footer">
        © {new Date().getFullYear()} Keshu Boutique Collection.
        All rights reserved.{' '}
        <Link to="/privacy" className="footer-link">
          Privacy Notice
        </Link>
      </footer>

    </div>
  );
}

export default Cart;
