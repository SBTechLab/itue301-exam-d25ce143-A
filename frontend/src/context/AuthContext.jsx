import { createContext, useContext, useState } from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [customer, setCustomer] = useState(null);
  const [token, setToken] = useState(null);
  const [role, setRole] = useState(null);

  /**
   * Updates authentication state.
   * Supports both real JWT backend responses ({ customer, token, role })
   * and simple demo login for Task 1 frontend testing.
   */
  const login = (authData) => {
    setCustomer(authData.customer || null);
    setToken(authData.token || null);
    setRole(authData.role || "customer");
  };

  const logout = () => {
    setCustomer(null);
    setToken(null);
    setRole(null);
  };

  return (
    <AuthContext.Provider value={{ customer, token, role, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
