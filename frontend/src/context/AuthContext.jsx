import { createContext, useContext, useState } from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [customer, setCustomer] = useState(() => {
    const saved = localStorage.getItem("sp_customer");
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem("sp_token") || null);
  const [role, setRole] = useState(() => localStorage.getItem("sp_role") || null);

  const login = (authData) => {
    const nextCustomer = authData.customer || null;
    const nextToken = authData.token || null;
    const nextRole = authData.role || "customer";

    setCustomer(nextCustomer);
    setToken(nextToken);
    setRole(nextRole);

    if (nextToken) {
      localStorage.setItem("sp_token", nextToken);
      localStorage.setItem("sp_role", nextRole);
      localStorage.setItem("sp_customer", JSON.stringify(nextCustomer));
    }
  };

  const logout = () => {
    setCustomer(null);
    setToken(null);
    setRole(null);
    localStorage.removeItem("sp_token");
    localStorage.removeItem("sp_role");
    localStorage.removeItem("sp_customer");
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
