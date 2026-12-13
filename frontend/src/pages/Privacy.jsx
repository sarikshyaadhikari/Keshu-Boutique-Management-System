import { Link } from 'react-router-dom';
import CustomerMenu from '../components/CustomerMenu';
import './Privacy.css';

// When this notice changes, update the date below and
// PRIVACY_NOTICE_VERSION in backend/inventory/models.py.
function Privacy() {
  return (
    <div className="privacy-page">

      <header className="privacy-header">
        <Link to="/" className="privacy-logo">
          KESHU <span>BOUTIQUE</span>
        </Link>

        <nav>
          <Link to="/">Home</Link>
          <Link to="/shop">Shop</Link>
          <CustomerMenu />
        </nav>
      </header>

      <main className="privacy-content">
        <h1>Privacy Notice</h1>
        <p className="privacy-updated">Last updated: 13 December 2026</p>

        <p>
          This notice explains what personal information Keshu Boutique
          collects when you create an account, why we collect it and the
          choices you have. We aim to follow the Australian Privacy
          Principles.
        </p>

        <h2>What we collect</h2>
        <ul>
          <li>Your username, first name, last name and email address</li>
          <li>
            Your password, which is stored in a protected (hashed) form
            that our staff cannot read
          </li>
          <li>The date and time you agreed to this notice</li>
        </ul>
        <p>We do not collect or store payment card details.</p>

        <h2>Why we collect it</h2>
        <p>
          We use your information to set up and manage your account, process
          your orders and provide customer support. We will not use it for
          marketing unless you clearly agree to that separately.
        </p>

        <h2>Information saved in your browser</h2>
        <p>
          Your browser stores your shopping cart and, while you are logged
          in, your account details and a login key. Logging out removes your
          account details and login key. If you use a shared computer, please
          log out and clear your cart when you finish.
        </p>

        <h2>Who can see it</h2>
        <p>
          Only authorised staff can view customer accounts. We do not sell
          your personal information.
        </p>

        <h2>How long we keep it</h2>
        <p>
          We keep your information only for as long as it is needed for your
          account, your orders or our legal obligations.
        </p>

        <h2>Your choices</h2>
        <p>
          You can ask our staff to show you the information we hold about
          you, correct it or delete it. If you do not agree to this notice,
          you can still browse the shop without creating an account.
        </p>

        <Link to="/register" className="privacy-register">
          Create an Account
        </Link>
      </main>

      <footer className="privacy-footer">
        © {new Date().getFullYear()} Keshu Boutique Collection.
        All rights reserved.
      </footer>

    </div>
  );
}

export default Privacy;
