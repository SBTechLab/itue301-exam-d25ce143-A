import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function NavBar() {
  const { token, role, customer, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <Link to="/" className="brand-link">
          SwiftParcel
        </Link>
      </div>
      <div className="navbar-links">
        <Link to="/" className="nav-link">
          Login
        </Link>
        <Link to="/book" className="nav-link">
          Book Parcel
        </Link>
        <Link to="/my-parcels" className="nav-link">
          My Parcels
        </Link>
        {role === "agent" && (
          <Link to="/agent" className="nav-link">
            Agent Panel
          </Link>
        )}
      </div>
      <div className="navbar-auth">
        {token && (
          <>
            <span className="user-badge">
              {customer?.name || customer?.email || "User"} ({role})
            </span>
            <button onClick={handleLogout} className="btn btn-logout">
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
}
