const Hub = require("../models/Hub");
const Parcel = require("../models/Parcel");
const Customer = require("../models/Customer");
const parcelEvents = require("../events/parcelEvents");
const generateTrackingId = require("../utils/generateTrackingId");

const FLOW = ["booked", "in-transit", "out-for-delivery", "delivered"];

const calculateCharge = (weightKg, serviceType) => {
  const base = 50 + 20 * weightKg;
  const total = serviceType === "express" ? base * 1.5 : base;
  return Math.round(total);
};

const bookParcel = async (req, res, next) => {
  try {
    const { originHubId, originHub, destinationCity, weightKg, serviceType } = req.body;

    let hub = null;
    if (originHubId) {
      hub = await Hub.findById(originHubId);
    } else if (originHub) {
      hub = await Hub.findOne({ name: originHub });
    }

    if (!hub) {
      return res.status(400).json({
        success: false,
        message: "Origin hub does not exist",
      });
    }

    if (!hub.isOperational) {
      return res.status(400).json({
        success: false,
        message: "Selected origin hub is currently not operational",
      });
    }

    const numericWeight = Number(weightKg);
    const charge = calculateCharge(numericWeight, serviceType);
    const trackingId = generateTrackingId();

    const parcel = await Parcel.create({
      trackingId,
      customerId: req.user.id,
      originHubId: hub._id,
      destinationCity: destinationCity.trim(),
      weightKg: numericWeight,
      serviceType,
      charge,
      status: "booked",
    });

    const customer = await Customer.findById(req.user.id).select("email");

    // Emit asynchronous notification event without waiting for it to finish
    parcelEvents.emit("parcel-booked", {
      trackingId: parcel.trackingId,
      destinationCity: parcel.destinationCity,
      customerEmail: customer ? customer.email : "unknown",
    });

    res.status(201).json({
      success: true,
      message: "Parcel booked successfully",
      trackingId: parcel.trackingId,
      parcel,
      data: parcel,
    });
  } catch (error) {
    next(error);
  }
};

const getAllParcels = async (req, res, next) => {
  try {
    const parcels = await Parcel.find()
      .populate("customerId", "name email")
      .populate("originHubId", "name city")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      message: "All parcels retrieved successfully",
      parcels,
      data: parcels,
    });
  } catch (error) {
    next(error);
  }
};

const getMyParcels = async (req, res, next) => {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id })
      .populate("originHubId", "name city")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      message: "Parcels retrieved successfully",
      parcels,
      data: parcels,
    });
  } catch (error) {
    next(error);
  }
};

const cancelParcel = async (req, res, next) => {
  try {
    const parcel = await Parcel.findById(req.params.id);

    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: "Parcel not found",
      });
    }

    if (parcel.customerId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to cancel this parcel",
      });
    }

    if (parcel.status !== "booked") {
      return res.status(400).json({
        success: false,
        message: `Cannot cancel parcel with status '${parcel.status}'`,
      });
    }

    parcel.status = "cancelled";
    await parcel.save();

    res.status(200).json({
      success: true,
      message: "Parcel cancelled successfully",
      parcel,
      data: parcel,
    });
  } catch (error) {
    next(error);
  }
};

const updateParcelStatus = async (req, res, next) => {
  try {
    const parcel = await Parcel.findById(req.params.id);

    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: "Parcel not found",
      });
    }

    if (parcel.status === "delivered" || parcel.status === "cancelled") {
      return res.status(400).json({
        success: false,
        message: `Cannot update status after parcel is ${parcel.status}`,
      });
    }

    const currentIndex = FLOW.indexOf(parcel.status);
    if (currentIndex === -1 || currentIndex >= FLOW.length - 1) {
      return res.status(400).json({
        success: false,
        message: "Invalid current parcel status",
      });
    }

    const requestedStatus = req.body && req.body.status;
    if (requestedStatus !== undefined) {
      const nextIndex = FLOW.indexOf(requestedStatus);
      if (nextIndex !== currentIndex + 1) {
        return res.status(400).json({
          success: false,
          message: `Invalid status transition from '${parcel.status}' to '${requestedStatus}'. Expected '${FLOW[currentIndex + 1]}'.`,
        });
      }
      parcel.status = requestedStatus;
    } else {
      parcel.status = FLOW[currentIndex + 1];
    }

    await parcel.save();

    res.status(200).json({
      success: true,
      message: `Parcel status updated to ${parcel.status}`,
      parcel,
      data: parcel,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  bookParcel,
  getAllParcels,
  getMyParcels,
  cancelParcel,
  updateParcelStatus,
};
