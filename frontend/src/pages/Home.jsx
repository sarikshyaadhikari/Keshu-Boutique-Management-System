
import { Link } from 'react-router-dom';
import CustomerMenu from '../components/CustomerMenu';
import './Home.css';

function Home() {
  return (
    <div className="storefront">

      {/* Website navigation */}
      <header className="store-header">
        <Link to="/" className="store-logo">
          KESHU <span>BOUTIQUE</span>
        </Link>

        <nav className="store-nav">
          <Link to="/">Home</Link>
          <Link to="/shop">Shop</Link>
          <CustomerMenu />
          {/* Navigation to the staff login page */}
          <Link to="/staff/login" className="admin-link">
            Staff Login
          </Link>
        </nav>
      </header>

      <main>

        {/* Main homepage banner */}
        <section className="hero-section">
          <div className="hero-content">
            <p className="hero-label">
              KESHU BOUTIQUE COLLECTION
            </p>

            <h1>
              Tradition meets
              <br />
              <span>modern elegance.</span>
            </h1>

            <p className="hero-description">
              Discover beautiful traditional and contemporary
              fashion, thoughtfully selected for every occasion.
            </p>

            <Link to="/shop" className="shop-button">
              Explore Collection
            </Link>
          </div>

          {/* Decorative brand logo */}
          <div className="hero-decoration">
            <div className="hero-circle">
              <span>K</span>
            </div>

            <p>STYLE • CULTURE • ELEGANCE</p>
          </div>
        </section>

        {/* Welcome section */}
        <section className="welcome-section">
          <p>WELCOME TO KESHU</p>

          <h2>Fashion for every occasion</h2>

          <span>
            Explore traditional clothing, contemporary styles,
            festival wear and accessories.
          </span>
        </section>

      </main>

      {/* Website footer */}
      <footer className="store-footer">
        © {new Date().getFullYear()} Keshu Boutique Collection.
        All rights reserved.{' '}
        <Link to="/privacy" className="footer-link">Privacy Notice</Link>
      </footer>

    </div>
  );
}

export default Home;
