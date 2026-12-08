import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../api/api";

const STATUS_COLORS = {
  booked: "blue",
  "in-transit": "orange",
  "out-for-delivery": "purple",
  delivered: "green",
  cancelled: "grey",
};

const NEXT_STATUS = {
  booked: "in-transit",
  "in-transit": "out-for-delivery",
  "out-for-delivery": "delivered",
};

export default function AgentPanel() {
  const { customer, token, logout } = useAuth();
  const navigate = useNavigate();

  const [parcels, setParcels] = useState([]);
  const [hubs, setHubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    const loadAgentData = async () => {
      setLoading(true);
      setError("");

      try {
        const [parcelsRes, hubsRes] = await Promise.all([
          apiRequest("/api/v1/parcels", { method: "GET", token }),
          apiRequest("/api/v1/hubs", { method: "GET" }),
        ]);

        if (parcelsRes.status === 401) {
          logout();
          navigate("/", { replace: true });
          return;
        }

        if (!parcelsRes.ok) {
          throw new Error("Unable to load parcels.");
        }

        const parcelsData = await parcelsRes.json();
        const hubsData = await hubsRes.json();

        setParcels(parcelsData.parcels || parcelsData.data || []);
        setHubs(hubsData.hubs || hubsData.data || []);
      } catch (err) {
        setError(err.message || "Unable to load agent dashboard data.");
      } finally {
        setLoading(false);
      }
    };

    loadAgentData();
  }, [token, logout, navigate]);

  const handleAdvanceStatus = async (parcel) => {
    if (busyId) return;
    setBusyId(parcel._id);
    setMessage("");
    setError("");

    try {
      const res = await apiRequest(`/api/v1/parcels/${parcel._id}/status`, {
        method: "PATCH",
        token,
      });

      if (res.status === 401) {
        logout();
        navigate("/", { replace: true });
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Failed to update parcel status.");
      }

      const updated = data.parcel || data.data || data;
      setParcels((prev) =>
        prev.map((item) =>
          item._id === parcel._id ? { ...item, status: updated.status } : item
        )
      );
      setMessage(`Parcel ${parcel.trackingId} moved to "${updated.status}".`);
    } catch (err) {
      setError(err.message || "Unable to update parcel status.");
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleHub = async (hub) => {
    if (busyId) return;
    setBusyId(hub._id);
    setMessage("");
    setError("");

    try {
      const res = await apiRequest(`/api/v1/hubs/${hub._id}`, {
        method: "PATCH",
        token,
      });

      if (res.status === 401) {
        logout();
        navigate("/", { replace: true });
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Failed to update hub.");
      }

      const updated = data.hub || data.data || data;
      setHubs((prev) =>
        prev.map((item) =>
          item._id === hub._id
            ? { ...item, isOperational: updated.isOperational }
            : item
        )
      );
      setMessage(
        `${hub.name} is now ${updated.isOperational ? "Operational" : "Inactive"}.`
      );
    } catch (err) {
      setError(err.message || "Unable to update hub.");
    } finally {
      setBusyId(null);
    }
  };

  const operationalHubsCount = hubs.filter((h) => h.isOperational).length;
  const activeParcelsCount = parcels.filter((p) =>
    ["booked", "in-transit", "out-for-delivery"].includes(p.status)
  ).length;
  const deliveredParcelsCount = parcels.filter(
    (p) => p.status === "delivered"
  ).length;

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
            <h2>Agent Dashboard</h2>
            <p className="info-text">
              Signed in as <strong>{customer?.name || "Agent"}</strong> — manage hubs and advance parcel deliveries.
            </p>
          </div>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-label">Total Parcels</span>
          <strong className="stat-value">{parcels.length}</strong>
        </div>
        <div className="stat-card">
          <span className="stat-label">Active Shipments</span>
          <strong className="stat-value">{activeParcelsCount}</strong>
        </div>
        <div className="stat-card">
          <span className="stat-label">Delivered</span>
          <strong className="stat-value">{deliveredParcelsCount}</strong>
        </div>
        <div className="stat-card">
          <span className="stat-label">Operational Hubs</span>
          <strong className="stat-value">
            {operationalHubsCount}/{hubs.length}
          </strong>
        </div>
      </div>

      {message && <p className="success-text">{message}</p>}
      {error && <p className="error-text">{error}</p>}

      {loading ? (
        <p className="loading-text">Loading agent dashboard...</p>
      ) : (
        <>
          <section className="agent-section">
            <h3>Hub Operations</h3>
            <div className="hubs-grid">
              {hubs.map((hub) => (
                <div key={hub._id} className="card hub-card">
                  <div className="parcel-card-header">
                    <strong>{hub.name}</strong>
                    <span
                      className="status-badge"
                      style={{
                        backgroundColor: hub.isOperational ? "green" : "grey",
                      }}
                    >
                      {hub.isOperational ? "Operational" : "Inactive"}
                    </span>
                  </div>
                  <p className="info-text">
                    {hub.city} • {hub.pincode}
                  </p>
                  <button
                    type="button"
                    className="btn btn-primary"
                    disabled={busyId === hub._id}
                    onClick={() => handleToggleHub(hub)}
                  >
                    {hub.isOperational ? "Set Inactive" : "Set Operational"}
                  </button>
                </div>
              ))}
            </div>
          </section>

          <section className="agent-section">
            <h3>All Parcels ({parcels.length})</h3>
            {parcels.length === 0 ? (
              <p className="info-text">No parcels found in the system.</p>
            ) : (
              <div className="parcels-grid">
                {parcels.map((parcel) => {
                  const nextLabel = NEXT_STATUS[parcel.status];
                  return (
                    <div key={parcel._id} className="parcel-card">
                      <div className="parcel-card-header">
                        <span className="tracking-id">{parcel.trackingId}</span>
                        <div className="parcel-badges">
                          {parcel.serviceType === "express" && (
                            <span className="express-tag">EXPRESS</span>
                          )}
                          <span
                            className="status-badge"
                            style={{
                              backgroundColor:
                                STATUS_COLORS[parcel.status] || "grey",
                            }}
                          >
                            {parcel.status}
                          </span>
                        </div>
                      </div>

                      <div className="parcel-card-body">
                        <p>
                          <strong>Customer:</strong>{" "}
                          {parcel.customerId?.name || "N/A"} (
                          {parcel.customerId?.email || "—"})
                        </p>
                        <p>
                          <strong>From:</strong>{" "}
                          {parcel.originHubId?.name || "Hub"} →{" "}
                          <strong>{parcel.destinationCity}</strong>
                        </p>
                        <p>
                          <strong>Weight:</strong> {parcel.weightKg} kg •{" "}
                          <strong>Charge:</strong> ₹{parcel.charge}
                        </p>
                      </div>

                      {nextLabel && (
                        <div className="parcel-card-footer">
                          <button
                            type="button"
                            className="btn btn-primary btn-block"
                            disabled={busyId === parcel._id}
                            onClick={() => handleAdvanceStatus(parcel)}
                          >
                            Move to "{nextLabel}"
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
