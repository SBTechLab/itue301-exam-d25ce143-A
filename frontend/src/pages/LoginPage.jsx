import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const { login, token, role } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password.trim()) {
      setError("Email and password are required.");
      return;
    }

    // Demo login for Task 1 (will be replaced with real JWT API in later tasks)
    const isAgent = email.toLowerCase().includes("agent");
    const assignedRole = isAgent ? "agent" : "customer";

    login({
      customer: {
        name: email.split("@")[0],
        email: email.trim(),
      },
      token: "demo-jwt-token",
      role: assignedRole,
    });

    navigate(assignedRole === "agent" ? "/agent" : "/my-parcels");
  };

  return (
    <div className="page-container">
      <div className="card form-card">
        <h2>SwiftParcel Login</h2>
        {token ? (
          <p className="info-text">
            You are already logged in as <strong>{role}</strong>.
          </p>
        ) : (
          <p className="info-text">
            Demo tip: use an email containing <code>agent</code> for agent role,
            or any other email for customer role.
          </p>
        )}

        {error && <p className="error-text">{error}</p>}

        <form onSubmit={handleSubmit} className="form">
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              required
            />
          </div>

          <button type="submit" className="btn btn-primary">
            Login
          </button>
        </form>
      </div>
    </div>
  );
}
