
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../CartContext';
import CustomerMenu from '../components/CustomerMenu';
import './Shop.css';

// Django product API
const API_URL = 'http://127.0.0.1:8000/api/products/';

function Shop() {
  // Store products retrieved from Django
  const [products, setProducts] = useState([]);

  // Track loading and errors
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Use the shared shopping cart
  const { cartCount, addToCart } = useCart();

  // Cart confirmation message
  const [message, setMessage] = useState('');

  // Get products when the Shop page opens
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch(API_URL);

        if (!response.ok) {
          throw new Error('Unable to load products.');
        }

        const data = await response.json();

        // Support normal and paginated API responses
        setProducts(Array.isArray(data) ? data : data.results || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  // Add product to shared shopping cart
  const handleAddToCart = (product) => {
    if (product.stock_quantity <= 0) {
      return;
    }

  
    addToCart(product);

    setMessage(`${product.name} added to your cart!`);
  };

  return (
    <div className="shop-page">

      {/* Navigation */}
      <header className="shop-header">
        <Link to="/" className="shop-logo">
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

      {/* Shop introduction */}
      <section className="shop-banner">
        <p>DISCOVER OUR COLLECTION</p>
        <h1>Our Products</h1>
        <span>
          Traditional elegance and contemporary fashion.
        </span>
      </section>

      {/* Product catalogue */}
      <main className="shop-container">

        <div className="shop-heading">
          <h2>Explore the Collection</h2>
          <p>{products.length} products available</p>
        </div>

        {/* Cart confirmation */}
        {message && (
          <p className="cart-message" role="status">
            {message}
          </p>
        )}

        {/* Loading message */}
        {loading && (
          <p className="shop-message">
            Loading products...
          </p>
        )}

        {/* Error message */}
        {!loading && error && (
          <p className="shop-message shop-error">
            {error}
          </p>
        )}

        {/* Empty product message */}
        {!loading && !error && products.length === 0 && (
          <p className="shop-message">
            No products are available at the moment.
          </p>
        )}

        {/* Product cards */}
        {!loading && !error && products.length > 0 && (
          <div className="product-grid">
            {products.map((product) => (
              <article className="product-card" key={product.id}>

                {/* Product image or placeholder */}
                <div className="product-image">
                  {product.image ? (
                    <img
                      src={product.image}
                      alt={product.name}
                    />
                  ) : (
                    <div className="image-placeholder">
                      <span>K</span>
                      <p>KESHU COLLECTION</p>
                    </div>
                  )}
                </div>

                {/* Product information */}
                <div className="product-information">

                  <p className="product-category">
                    {product.category || 'Fashion'}
                  </p>

                  <h3>{product.name}</h3>

                  <p className="product-description">
                    {product.description}
                  </p>

                  <div className="product-details">
                    <span>
                      Colour: {product.colour || 'Not specified'}
                    </span>

                    <span>
                      Sizes: {product.size || 'Not specified'}
                    </span>
                  </div>

                  <div className="product-bottom">
                    <strong>
                      ${Number(product.price).toFixed(2)}
                    </strong>

                    <span>
                      {product.stock_quantity > 0
                        ? 'In Stock'
                        : 'Out of Stock'}
                    </span>
                  </div>

                  {/* Add to Cart button */}
                  <button
                    className="add-to-cart-button"
                    onClick={() => handleAddToCart(product)}
                    disabled={product.stock_quantity <= 0}
                  >
                    {product.stock_quantity > 0
                      ? 'Add to Cart'
                      : 'Out of Stock'}
                  </button>

                </div>
              </article>
            ))}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="shop-footer">
        © {new Date().getFullYear()} Keshu Boutique Collection.
        All rights reserved.{' '}
        <Link to="/privacy" className="footer-link">Privacy Notice</Link>
      </footer>

    </div>
  );
}

export default Shop;
