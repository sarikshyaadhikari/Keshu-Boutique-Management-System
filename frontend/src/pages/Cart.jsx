
import { Link } from 'react-router-dom';
import { useCart } from '../CartContext';
import CustomerMenu from '../components/CustomerMenu';
import './Cart.css';

function Cart() {
  const {
    cart,
    cartCount,
    subtotal,
    increaseQuantity,
    decreaseQuantity,
    removeFromCart,
    clearCart,
  } = useCart();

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
        <span>Review your selected pieces before checkout.</span>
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
                <article className="cart-item" key={item.id}>

                  <div className="cart-item-image">
                    {item.image ? (
                      <img src={item.image} alt={item.name} />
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

                    <p>Colour: {item.colour || 'Not specified'}</p>
                    <p>Size: {item.size || 'Not specified'}</p>

                    <strong>
                      ${Number(item.price).toFixed(2)}
                    </strong>

                    <div className="quantity-controls">
                      <button
                        onClick={() => decreaseQuantity(item.id)}
                      >
                        −
                      </button>

                      <span>{item.quantity}</span>

                      <button
                        onClick={() => increaseQuantity(item.id)}
                        disabled={item.quantity >= item.stock_quantity}
                      >
                        +
                      </button>
                    </div>

                    <button
                      className="remove-item"
                      onClick={() => removeFromCart(item.id)}
                    >
                      Remove
                    </button>
                  </div>

                  <div className="cart-item-total">
                    ${(Number(item.price) * item.quantity).toFixed(2)}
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
                <strong>${subtotal.toFixed(2)}</strong>
              </div>

              <p>Delivery costs will be confirmed at checkout.</p>

              <button
                className="checkout-button"
                disabled
                title="Checkout will be available in the next step"
              >
                Checkout — Coming Soon
              </button>

              <Link to="/shop" className="back-to-shop">
                Continue Shopping
              </Link>
            </div>
          </>
        )}

      </main>

      <footer className="cart-footer">
        © {new Date().getFullYear()} Keshu Boutique Collection.
        All rights reserved.{' '}
        <Link to="/privacy" className="footer-link">Privacy Notice</Link>
      </footer>

    </div>
  );
}

export default Cart;
