const mongoose = require("mongoose");

const parcelSchema = new mongoose.Schema(
  {
    trackingId: {
      type: String,
      required: [true, "Tracking ID is required"],
      unique: true,
      trim: true,
    },
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
      required: [true, "Customer ID is required"],
    },
    originHubId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Hub",
      required: [true, "Origin Hub ID is required"],
    },
    destinationCity: {
      type: String,
      required: [true, "Destination city is required"],
      trim: true,
    },
    weightKg: {
      type: Number,
      required: [true, "Weight is required"],
      min: [0.1, "weightKg must be at least 0.1"],
      max: [30, "weightKg must be at most 30"],
    },
    serviceType: {
      type: String,
      enum: ["standard", "express"],
      default: "standard",
    },
    charge: {
      type: Number,
      required: [true, "Charge is required"],
      min: [0, "charge must be at least 0"],
    },
    status: {
      type: String,
      enum: [
        "booked",
        "in-transit",
        "out-for-delivery",
        "delivered",
        "cancelled",
      ],
      default: "booked",
    },
  },
  {
    timestamps: true,
    collection: "Parcel",
  }
);

parcelSchema.index({ customerId: 1, createdAt: -1 });

module.exports = mongoose.model("Parcel", parcelSchema);
