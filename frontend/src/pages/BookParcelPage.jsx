import { useState } from "react";

const SAMPLE_HUBS = ["Mumbai Hub", "Delhi Hub", "Bengaluru Hub", "Ahmedabad Hub"];

export default function BookParcelPage() {
  const [originHub, setOriginHub] = useState(SAMPLE_HUBS[0]);
  const [destinationCity, setDestinationCity] = useState("");
  const [weightKg, setWeightKg] = useState("1");
  const [serviceType, setServiceType] = useState("standard");
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Calculate live estimated charge directly during rendering
  const numericWeight = parseFloat(weightKg);
  const isValidWeight = !Number.isNaN(numericWeight) && numericWeight > 0;
  const baseCharge = isValidWeight ? 50 + 20 * numericWeight : 0;
  const estimate = isValidWeight
    ? Math.round(serviceType === "express" ? baseCharge * 1.5 : baseCharge)
    : 0;

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");
    setSuccessMessage("");

    if (!originHub.trim()) {
      setError("Please select an origin hub.");
      return;
    }
    if (!destinationCity.trim()) {
      setError("Destination city is required.");
      return;
    }
    if (!isValidWeight) {
      setError("Weight must be a positive number.");
      return;
    }

    setSuccessMessage(
      `Parcel booked from ${originHub} to ${destinationCity.trim()} (${numericWeight} kg, ${serviceType}) — Estimated Charge: ₹${estimate}`
    );
    setDestinationCity("");
    setWeightKg("1");
    setServiceType("standard");
  };

  return (
    <div className="page-container">
      <div className="card form-card">
        <h2>Book a Parcel</h2>

        {error && <p className="error-text">{error}</p>}
        {successMessage && <p className="success-text">{successMessage}</p>}

        <form onSubmit={handleSubmit} className="form">
          <div className="form-group">
            <label htmlFor="originHub">Origin Hub</label>
            <select
              id="originHub"
              value={originHub}
              onChange={(e) => setOriginHub(e.target.value)}
            >
              {SAMPLE_HUBS.map((hub) => (
                <option key={hub} value={hub}>
                  {hub}
                </option>
              ))}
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

          <div className="form-group">
            <label htmlFor="weightKg">Weight (kg)</label>
            <input
              id="weightKg"
              type="number"
              step="0.1"
              min="0.1"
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
              <option value="express">Express</option>
            </select>
          </div>

          <div className="estimate-box">
            <span>Estimated Charge:</span>
            <strong>₹{estimate}</strong>
          </div>

          <button type="submit" className="btn btn-primary">
            Book Parcel
          </button>
        </form>
      </div>
    </div>
  );
}
