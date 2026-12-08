import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../api/api";

export default function BookParcelPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [hubs, setHubs] = useState([]);
  const [originHubId, setOriginHubId] = useState("");
  const [destinationCity, setDestinationCity] = useState("");
  const [weightKg, setWeightKg] = useState("1");
  const [serviceType, setServiceType] = useState(
    () => localStorage.getItem("sp_default_service") || "standard"
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    const loadHubs = async () => {
      try {
        const res = await apiRequest("/api/v1/hubs");
        const data = await res.json();
        const hubList = data.hubs || data.data || [];
        setHubs(hubList);
        if (hubList.length > 0) {
          const firstOperational = hubList.find((h) => h.isOperational) || hubList[0];
          setOriginHubId(firstOperational._id);
        }
      } catch {
        setError("Unable to load origin hubs.");
      }
    };

    loadHubs();
  }, []);

  // Calculate live estimated charge directly during rendering
  const numericWeight = parseFloat(weightKg);
  const isValidWeight = !Number.isNaN(numericWeight) && numericWeight > 0;
  const baseCharge = isValidWeight ? 50 + 20 * numericWeight : 0;
  const estimate = isValidWeight
    ? Math.round(serviceType === "express" ? baseCharge * 1.5 : baseCharge)
    : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMessage("");

    if (!originHubId) {
      setError("Please select an origin hub.");
      return;
    }
    if (!destinationCity.trim()) {
      setError("Destination city is required.");
      return;
    }
    if (!isValidWeight || numericWeight < 1 || numericWeight > 100) {
      setError("Weight must be between 1 kg and 100 kg.");
      return;
    }

    setSubmitting(true);

    try {
      const response = await apiRequest("/api/v1/parcels", {
        method: "POST",
        token,
        body: {
          originHubId,
          destinationCity: destinationCity.trim(),
          weightKg: numericWeight,
          serviceType,
        },
      });

      if (response.status === 401) {
        logout();
        navigate("/", { replace: true });
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to book parcel.");
      }

      const createdParcel = data.parcel || data.data || data;
      const trackingId = createdParcel.trackingId;

      setSuccessMessage(
        trackingId
          ? `Parcel booked successfully! Tracking ID: ${trackingId}`
          : "Parcel booked successfully!"
      );
      setDestinationCity("");
      setWeightKg("1");
      setServiceType("standard");
    } catch (err) {
      setError(err.message || "Unable to book parcel. Please try again.");
    } finally {
      setSubmitting(false);
    }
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
            <h2>Book a Parcel</h2>
            <p className="info-text">
              Select an operational origin hub and enter parcel details for instant pricing.
            </p>
          </div>
        </div>
      </div>

      <div className="card form-card">

        {error && <p className="error-text">{error}</p>}
        {successMessage && <p className="success-text">{successMessage}</p>}

        <form onSubmit={handleSubmit} className="form">
          <div className="form-group">
            <label htmlFor="originHub">Origin Hub</label>
            <select
              id="originHub"
              value={originHubId}
              onChange={(e) => setOriginHubId(e.target.value)}
            >
              {hubs.length === 0 ? (
                <option value="">Loading hubs...</option>
              ) : (
                hubs.map((hub) => (
                  <option key={hub._id} value={hub._id}>
                    {hub.name} ({hub.city}) {!hub.isOperational ? "— Inactive" : ""}
                  </option>
                ))
              )}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="destinationCity">Destination City</label>
            <input
              id="destinationCity"
              type="text"
              value={destinationCity}
              onChange={(e) => setDestinationCity(e.target.value)}
              placeholder="e.g. Pune"
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="weightKg">Weight (1–100 kg)</label>
              <input
                id="weightKg"
                type="number"
                step="0.1"
                min="1"
                max="100"
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="serviceType">Service Type</label>
              <select
                id="serviceType"
                value={serviceType}
                onChange={(e) => setServiceType(e.target.value)}
              >
                <option value="standard">Standard</option>
                <option value="express">Express (1.5×)</option>
              </select>
            </div>
          </div>

          <div className="estimate-box">
            <span>Estimated Charge</span>
            <strong>₹{estimate}</strong>
          </div>

          <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
            {submitting ? "Booking..." : "Book Parcel"}
          </button>
        </form>
      </div>
    </div>
  );
}
