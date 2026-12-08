import { useState } from "react";
import ParcelCard from "../components/ParcelCard";

const SAMPLE_PARCELS = [
  {
    trackingId: "SP-1001",
    destinationCity: "Pune",
    weightKg: 2,
    serviceType: "express",
    status: "booked",
    charge: 135,
  },
  {
    trackingId: "SP-1002",
    destinationCity: "Jaipur",
    weightKg: 3.5,
    serviceType: "standard",
    status: "in-transit",
    charge: 120,
  },
  {
    trackingId: "SP-1003",
    destinationCity: "Chennai",
    weightKg: 1,
    serviceType: "express",
    status: "out-for-delivery",
    charge: 105,
  },
  {
    trackingId: "SP-1004",
    destinationCity: "Kolkata",
    weightKg: 5,
    serviceType: "standard",
    status: "delivered",
    charge: 150,
  },
  {
    trackingId: "SP-1005",
    destinationCity: "Surat",
    weightKg: 1.5,
    serviceType: "standard",
    status: "cancelled",
    charge: 80,
  },
];

export default function MyParcelsPage() {
  const [parcels, setParcels] = useState(SAMPLE_PARCELS);
  const [loading] = useState(false);

  const handleCancel = (trackingId) => {
    setParcels((prev) =>
      prev.map((parcel) =>
        parcel.trackingId === trackingId
          ? { ...parcel, status: "cancelled" }
          : parcel
      )
    );
  };

  return (
    <div className="page-container">
      <h2>My Parcels</h2>
      {loading ? (
        <p className="loading-text">Loading parcels...</p>
      ) : parcels.length === 0 ? (
        <p>No parcels found.</p>
      ) : (
        <div className="parcels-grid">
          {parcels.map((parcel) => (
            <ParcelCard
              key={parcel.trackingId}
              trackingId={parcel.trackingId}
              destinationCity={parcel.destinationCity}
              weightKg={parcel.weightKg}
              serviceType={parcel.serviceType}
              status={parcel.status}
              charge={parcel.charge}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </div>
  );
}
