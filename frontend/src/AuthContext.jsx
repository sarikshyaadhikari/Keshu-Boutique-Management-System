
import { createContext, useContext, useState } from "react";

// Create authentication context
const AuthContext = createContext(null);

// Authentication provider
export function AuthProvider({ children }) {
  const [token, setToken] = useState(
    () => localStorage.getItem("keshu-token")
  );

  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("keshu-user");
    return savedUser ? JSON.parse(savedUser) : null;
  });

  // Save customer login details
  const login = (newToken, userData) => {
    localStorage.setItem("keshu-token", newToken);
    localStorage.setItem("keshu-user", JSON.stringify(userData));

    setToken(newToken);
    setUser(userData);
  };

  // Log out customer
  const logout = () => {
    localStorage.removeItem("keshu-token");
    localStorage.removeItem("keshu-user");

    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        isAuthenticated: Boolean(token),
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// Custom hook to access authentication
export function useAuth() {
  return useContext(AuthContext);
}
