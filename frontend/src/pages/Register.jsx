
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Register.css';

const API_URL = 'http://127.0.0.1:8000/api/register/';

function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    username: '',
    email: '',
    first_name: '',
    last_name: '',
    password: '',
    privacy_consent: false,
  });

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    const { name, type, checked, value } = event.target;

    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value,
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        const messages = Object.entries(data)
          .map(([field, errors]) =>
            `${field}: ${Array.isArray(errors) ? errors.join(', ') : errors}`
          )
          .join(' | ');

        throw new Error(messages || 'Registration failed.');
      }

      setSuccess('Your account has been created successfully!');

      setTimeout(() => navigate('/login'), 1500);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-page">
      <div className="register-card">
        <Link to="/" className="register-logo">
          K
          <span>KESHU COLLECTION</span>
        </Link>

        <h1>Create Account</h1>
        <p className="register-subtitle">
          Join Keshu Boutique Collection
        </p>

        <form onSubmit={handleSubmit}>
          <label>Username</label>
          <input
            type="text"
            name="username"
            value={formData.username}
            onChange={handleChange}
            required
          />

          <label>Email Address</label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            required
          />

          <label>First Name</label>
          <input
            type="text"
            name="first_name"
            value={formData.first_name}
            onChange={handleChange}
            required
          />

          <label>Last Name</label>
          <input
            type="text"
            name="last_name"
            value={formData.last_name}
            onChange={handleChange}
            required
          />

          <label>Password</label>
          <input
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            minLength="8"
            aria-describedby="password-hint"
            required
          />
          <p id="password-hint" className="register-hint">
            Use at least 8 characters. Avoid common passwords, only
            numbers, or your name or email.
          </p>

          {/* Customers must agree before an account is created. */}
          <label className="register-consent">
            <input
              type="checkbox"
              name="privacy_consent"
              checked={formData.privacy_consent}
              onChange={handleChange}
              required
            />
            <span>
              I have read and agree to the{' '}
              <Link to="/privacy" target="_blank" rel="noopener">
                Privacy Notice
              </Link>
            </span>
          </label>

          {error && <p className="register-error">{error}</p>}
          {success && <p className="register-success">{success}</p>}

          <button type="submit" disabled={loading}>
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <p className="register-login">
          Already have an account? <Link to="/login">Sign In</Link>
        </p>
      </div>
    </div>
  );
}

export default Register;
