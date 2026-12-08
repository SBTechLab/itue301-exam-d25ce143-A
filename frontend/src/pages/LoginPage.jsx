import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../api/api";

export default function LoginPage() {
  const [mode, setMode] = useState("login"); // "login" | "register"
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const { login, token, role, customer } = useAuth();
  const navigate = useNavigate();

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError("");
    setSuccessMessage("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMessage("");

    if (!email.trim() || !password.trim()) {
      setError("Email and password are required.");
      return;
    }

    if (mode === "register") {
      if (!name.trim() || !phone.trim()) {
        setError("Name and phone number are required to register.");
        return;
      }
      if (!/^[0-9]{10}$/.test(phone.trim())) {
        setError("Phone number must be exactly 10 digits.");
        return;
      }
      if (password.length < 8) {
        setError("Password must be at least 8 characters.");
        return;
      }
    }

    setSubmitting(true);

    try {
      if (mode === "register") {
        const res = await apiRequest("/api/v1/auth/register", {
          method: "POST",
          body: {
            name: name.trim(),
            email: email.trim(),
            password,
            phone: phone.trim(),
          },
        });

        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.message || "Registration failed.");
        }

        setSuccessMessage("Account created! You can now sign in.");
        setMode("login");
        setPassword("");
      } else {
        const res = await apiRequest("/api/v1/auth/login", {
          method: "POST",
          body: {
            email: email.trim(),
            password,
          },
        });

        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.message || "Invalid email or password.");
        }

        login({
          customer: data.customer,
          token: data.token,
          role: data.role,
        });

        navigate(data.role === "agent" ? "/agent" : "/my-parcels");
      }
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="landing-page">
      <div className="auth-wrapper">
        <div className="auth-hero">
          <span className="hero-pill">
            <span className="pill-dot" />
            Real-Time Parcel Telemetry · Safe Dispatch · TTL Hub Cache
          </span>
          <h1>
            SwiftParcel{" "}
            <span className="text-gradient">Courier Booking</span> &amp; Tracking
            System
          </h1>
          <p>
            Replacing manual bookings with instant digital waybills,
            forward-only status locks for field agents, and sub-5ms cached hub
            lookups.
          </p>
          <div className="hero-stats">
            <div className="stat-box">
              <strong>₹50</strong>
              <span>Base Standard Rate</span>
            </div>
            <div className="stat-box">
              <strong>1.5×</strong>
              <span>Express Priority</span>
            </div>
            <div className="stat-box">
              <strong>60s TTL</strong>
              <span>Cached Hub Lookups</span>
            </div>
          </div>
        </div>

      <div className="card auth-card">
        <div className="auth-tabs">
          <button
            type="button"
            className={`auth-tab ${mode === "login" ? "active" : ""}`}
            onClick={() => switchMode("login")}
          >
            Sign In
          </button>
          <button
            type="button"
            className={`auth-tab ${mode === "register" ? "active" : ""}`}
            onClick={() => switchMode("register")}
          >
            Sign Up
          </button>
        </div>

        <h2>{mode === "login" ? "Welcome Back" : "Create Account"}</h2>

        {token && (
          <p className="info-text">
            Signed in as <strong>{customer?.name || customer?.email}</strong> ({role}).
          </p>
        )}

        {error && <p className="error-text">{error}</p>}
        {successMessage && <p className="success-text">{successMessage}</p>}

        <form onSubmit={handleSubmit} className="form">
          {mode === "register" && (
            <>
              <div className="form-group">
                <label htmlFor="name">Full Name</label>
                <input
                  id="name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Aarav Patel"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="phone">Phone Number (10 digits)</label>
                <input
                  id="phone"
                  type="tel"
                  pattern="[0-9]{10}"
                  maxLength={10}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="9876543210"
                  required
                />
              </div>
            </>
          )}

          <div className="form-group">
            <label htmlFor="email">Email Address</label>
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
            <label htmlFor="password">
              Password {mode === "register" ? "(min 8 characters)" : ""}
            </label>
            <input
              id="password"
              type="password"
              minLength={mode === "register" ? 8 : undefined}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={
                mode === "register" ? "At least 8 characters" : "Enter your password"
              }
              required
            />
          </div>

          <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
            {submitting
              ? mode === "login"
                ? "Signing in..."
                : "Creating account..."
              : mode === "login"
              ? "Sign In"
              : "Create Account"}
          </button>
        </form>
      </div>
      </div>

      <section className="landing-features">
        <div className="feature-card">
          <h4>Instant Digital Waybills</h4>
          <p>Server-verified pricing with live standard &amp; express fare calculation.</p>
        </div>
        <div className="feature-card">
          <h4>Role-Secured Dispatch</h4>
          <p>JWT-protected customer bookings and forward-only agent status transitions.</p>
        </div>
        <div className="feature-card">
          <h4>Async SMS Notifications</h4>
          <p>Event-driven background alerts that never slow down your booking response.</p>
        </div>
      </section>
    </div>
  );
}
