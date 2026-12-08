import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function NavBar({ darkMode, onToggleDarkMode }) {
  const { token, role, customer, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const isActive = (path) => (location.pathname === path ? "nav-link active" : "nav-link");

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <Link to={token ? (role === "agent" ? "/agent" : "/my-parcels") : "/"} className="brand-link">
          SwiftParcel
        </Link>
      </div>
      <div className="navbar-links">
        {!token && (
          <Link to="/" className={isActive("/")}>
            Login
          </Link>
        )}
        {token && role === "customer" && (
          <>
            <Link to="/my-parcels" className={isActive("/my-parcels")}>
              Dashboard
            </Link>
            <Link to="/book" className={isActive("/book")}>
              Book Parcel
            </Link>
          </>
        )}
        {token && role === "agent" && (
          <Link to="/agent" className={isActive("/agent")}>
            Agent Dashboard
          </Link>
        )}
        {token && (
          <Link to="/profile" className={isActive("/profile")}>
            Profile &amp; Settings
          </Link>
        )}
      </div>
      <div className="navbar-auth">
        <button
          type="button"
          className="btn-theme"
          onClick={onToggleDarkMode}
          title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
        >
          {darkMode ? "☀ Light" : "🌙 Dark"}
        </button>
        {token && (
          <>
            <Link to="/profile" className="user-badge">
              {customer?.name || customer?.email || "User"} ({role})
            </Link>
            <button onClick={handleLogout} className="btn btn-logout">
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
}
