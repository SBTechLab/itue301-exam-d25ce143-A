const Hub = require("../models/Hub");

const getHubs = async (req, res, next) => {
  try {
    const hubs = await Hub.find().sort({ name: 1 });
    res.status(200).json({
      success: true,
      message: "Hubs retrieved successfully",
      hubs,
      data: hubs,
    });
  } catch (error) {
    next(error);
  }
};

const toggleHubOperation = async (req, res, next) => {
  try {
    const hub = await Hub.findById(req.params.id);

    if (!hub) {
      return res.status(404).json({
        success: false,
        message: "Hub not found",
      });
    }

    hub.isOperational = !hub.isOperational;
    await hub.save();

    res.status(200).json({
      success: true,
      message: `Hub is now ${hub.isOperational ? "operational" : "non-operational"}`,
      hub,
      data: hub,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getHubs, toggleHubOperation };
