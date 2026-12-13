import { useState } from "react";
import { Link } from "react-router-dom";
import "./StaffLogin.css";

function StaffLogin() {

  // Store login details and error message.
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  // Handle staff login.
  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    try {

      // Send login details to Django API.
      const response = await fetch(
        "http://127.0.0.1:8000/api/staff/login/",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ username, password }),
        }
      );

      const data = await response.json();

      // Check whether login was successful.
if (response.ok && data.token) {
  sessionStorage.setItem("staffToken", data.token);
  window.location.replace("/admin/dashboard");
} else {
  setError("Invalid username or password.");
}

    } catch {
      setError("Unable to connect to the server.");
    }
  };

  return (
    <div className="staff-login">
      <h1>Staff Login</h1>

      {/* Staff login form */}
      <form onSubmit={handleLogin}>

        <label htmlFor="username">Username</label>
        <input
          id="username"
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
        />

        <label htmlFor="password">Password</label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        {/* Display login error */}
        {error && <p role="alert" style={{ color: "red" }}>{error}</p>}

        <button type="submit">Login</button>
      </form>

      {/* Return to homepage */}
      <Link to="/">Back to Home</Link>
    </div>
  );
}

export default StaffLogin;