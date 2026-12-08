import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProfilePage({ darkMode, onToggleDarkMode }) {
  const { customer, role, logout } = useAuth();
  const navigate = useNavigate();

  const [smsAlerts, setSmsAlerts] = useState(
    () => localStorage.getItem("sp_sms_alerts") !== "false"
  );
  const [defaultService, setDefaultService] = useState(
    () => localStorage.getItem("sp_default_service") || "standard"
  );
  const [savedNotice, setSavedNotice] = useState("");

  const handleSavePreferences = (e) => {
    e.preventDefault();
    localStorage.setItem("sp_sms_alerts", String(smsAlerts));
    localStorage.setItem("sp_default_service", defaultService);
    setSavedNotice("Preferences saved successfully.");
    setTimeout(() => setSavedNotice(""), 3000);
  };

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div className="title-with-back">
          <button
            type="button"
            className="btn-back"
            onClick={() => navigate(-1)}
          >
            ← Back
          </button>
          <div>
            <h2>Profile &amp; Settings</h2>
            <p className="info-text">Manage your account details and app preferences.</p>
          </div>
        </div>
      </div>

      {savedNotice && <p className="success-text">{savedNotice}</p>}

      <div className="profile-grid">
        <div className="card">
          <h3>Account Information</h3>
          <div className="profile-avatar-row">
            <div className="avatar-circle">
              {(customer?.name || customer?.email || "U")[0].toUpperCase()}
            </div>
            <div>
              <strong className="profile-name">{customer?.name || "User"}</strong>
              <span className="role-pill">{role}</span>
            </div>
          </div>

          <div className="profile-details">
            <div className="detail-row">
              <span>Email</span>
              <strong>{customer?.email || "—"}</strong>
            </div>
            <div className="detail-row">
              <span>Phone</span>
              <strong>{customer?.phone || "—"}</strong>
            </div>
            <div className="detail-row">
              <span>Account Role</span>
              <strong style={{ textTransform: "capitalize" }}>{role}</strong>
            </div>
          </div>

          <div className="profile-actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => navigate(role === "agent" ? "/agent" : "/my-parcels")}
            >
              Go to Dashboard
            </button>
            <button
              type="button"
              className="btn btn-danger-outline"
              onClick={handleLogout}
            >
              Sign Out
            </button>
          </div>
        </div>

        <div className="card">
          <h3>App Preferences</h3>
          <form onSubmit={handleSavePreferences} className="form">
            <div className="setting-item">
              <div>
                <strong>Dark Mode</strong>
                <p className="info-text">Switch between light and dark theme.</p>
              </div>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={onToggleDarkMode}
              >
                {darkMode ? "☀ Light Mode" : "🌙 Dark Mode"}
              </button>
            </div>

            <div className="setting-item">
              <div>
                <strong>SMS &amp; Email Notifications</strong>
                <p className="info-text">Receive alerts when parcel status changes.</p>
              </div>
              <input
                type="checkbox"
                className="toggle-checkbox"
                checked={smsAlerts}
                onChange={(e) => setSmsAlerts(e.target.checked)}
              />
            </div>

            {role === "customer" && (
              <div className="form-group">
                <label htmlFor="defaultService">Default Service Type</label>
                <select
                  id="defaultService"
                  value={defaultService}
                  onChange={(e) => setDefaultService(e.target.value)}
                >
                  <option value="standard">Standard</option>
                  <option value="express">Express (1.5×)</option>
                </select>
              </div>
            )}

            <button type="submit" className="btn btn-primary">
              Save Preferences
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
