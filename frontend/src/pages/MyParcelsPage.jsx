import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../api/api";
import ParcelCard from "../components/ParcelCard";

const STATUS_OPTIONS = [
  "All",
  "booked",
  "in-transit",
  "out-for-delivery",
  "delivered",
  "cancelled",
];

export default function MyParcelsPage() {
  const { token, customer, logout } = useAuth();
  const navigate = useNavigate();

  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [cancellingId, setCancellingId] = useState(null);
  const [actionMessage, setActionMessage] = useState("");
  const [actionError, setActionError] = useState("");

  useEffect(() => {
    const fetchParcels = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await apiRequest("/api/v1/parcels/my", {
          method: "GET",
          token,
        });

        if (response.status === 401) {
          logout();
          navigate("/", { replace: true });
          return;
        }

        if (!response.ok) {
          throw new Error("Failed to fetch parcels");
        }

        const data = await response.json();
        const parcelList = Array.isArray(data)
          ? data
          : data.parcels || data.data || [];
        setParcels(parcelList);
      } catch {
        setError("Unable to load your parcels. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchParcels();
  }, [token, logout, navigate]);

  const handleCancel = async (parcel) => {
    if (parcel.status !== "booked" || cancellingId) {
      return;
    }

    const parcelId = parcel._id;
    setCancellingId(parcelId);
    setActionMessage("");
    setActionError("");

    try {
      const response = await apiRequest(`/api/v1/parcels/${parcelId}/cancel`, {
        method: "PATCH",
        token,
      });

      if (response.status === 401) {
        logout();
        navigate("/", { replace: true });
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to cancel parcel.");
      }

      const updatedParcel = data.parcel || data.data || data;

      setParcels((prev) =>
        prev.map((item) =>
          item._id === parcelId ? { ...item, ...updatedParcel } : item
        )
      );
      setActionMessage(`Parcel ${parcel.trackingId} has been cancelled.`);
    } catch (err) {
      setActionError(err.message || "Unable to cancel parcel.");
    } finally {
      setCancellingId(null);
    }
  };

  const filteredParcels =
    statusFilter === "All"
      ? parcels
      : parcels.filter((parcel) => parcel.status === statusFilter);

  const activeCount = parcels.filter((p) =>
    ["booked", "in-transit", "out-for-delivery"].includes(p.status)
  ).length;
  const deliveredCount = parcels.filter((p) => p.status === "delivered").length;
  const totalSpent = parcels
    .filter((p) => p.status !== "cancelled")
    .reduce((sum, p) => sum + (p.charge || 0), 0);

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
            <h2>Customer Dashboard</h2>
            <p className="info-text">
              Welcome back, <strong>{customer?.name || "Customer"}</strong>. Track and manage your shipments.
            </p>
          </div>
        </div>
        <div className="header-actions">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => navigate("/book")}
          >
            + Book Parcel
          </button>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-label">Total Parcels</span>
          <strong className="stat-value">{parcels.length}</strong>
        </div>
        <div className="stat-card">
          <span className="stat-label">Active Shipments</span>
          <strong className="stat-value">{activeCount}</strong>
        </div>
        <div className="stat-card">
          <span className="stat-label">Delivered</span>
          <strong className="stat-value">{deliveredCount}</strong>
        </div>
        <div className="stat-card">
          <span className="stat-label">Total Spent</span>
          <strong className="stat-value">₹{totalSpent}</strong>
        </div>
      </div>

      <div className="section-toolbar">
        <h3>My Parcels</h3>
        <div className="filter-group">
          <label htmlFor="statusFilter">Filter by Status:</label>
          <select
            id="statusFilter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            {STATUS_OPTIONS.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>
      </div>

      {actionMessage && <p className="success-text">{actionMessage}</p>}
      {actionError && <p className="error-text">{actionError}</p>}

      {loading ? (
        <p className="loading-text">Loading parcels...</p>
      ) : error ? (
        <p className="error-text">{error}</p>
      ) : filteredParcels.length === 0 ? (
        <p className="info-text">
          {parcels.length === 0
            ? "You have not booked any parcels yet."
            : `No parcels found with status "${statusFilter}".`}
        </p>
      ) : (
        <div className="parcels-grid">
          {filteredParcels.map((parcel) => (
            <ParcelCard
              key={parcel._id || parcel.trackingId}
              trackingId={parcel.trackingId}
              destinationCity={parcel.destinationCity}
              weightKg={parcel.weightKg}
              serviceType={parcel.serviceType}
              status={parcel.status}
              charge={parcel.charge}
              onCancel={() => handleCancel(parcel)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
