import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './CustomerMenu.css';

const LOGOUT_URL = 'http://127.0.0.1:8000/api/logout/';

// Read the customer details saved by the login page.
function getSavedCustomer() {
  try {
    if (!localStorage.getItem('keshu-token')) {
      return null;
    }

    return JSON.parse(localStorage.getItem('keshu-user'));
  } catch {
    return null;
  }
}

// Shows a login link to visitors, or the customer's name
// and a logout button to customers who are logged in.
function CustomerMenu() {
  const navigate = useNavigate();
  const [customer, setCustomer] = useState(getSavedCustomer);

  const handleLogout = async () => {
    const token = localStorage.getItem('keshu-token');

    // Remove the customer's details from this browser first, so they
    // are cleared even if the server cannot be reached.
    localStorage.removeItem('keshu-token');
    localStorage.removeItem('keshu-user');
    setCustomer(null);
    navigate('/');

    // Cancel the token on the server.
    try {
      await fetch(LOGOUT_URL, {
        method: 'POST',
        headers: {
          Authorization: `Token ${token}`,
        },
      });
    } catch {
      // The customer is already logged out on this browser.
    }
  };

  if (!customer) {
    return <Link to="/login">Customer Login</Link>;
  }

  return (
    <>
      <span className="customer-greeting">
        Hi, {customer.first_name || customer.username}
      </span>

      <button
        type="button"
        className="customer-logout"
        onClick={handleLogout}
      >
        Logout
      </button>
    </>
  );
}

export default CustomerMenu;
