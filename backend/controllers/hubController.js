const Hub = require("../models/Hub");
const cache = require("../config/cache");

const HUBS_CACHE_KEY = "hubs:all";

const getHubs = async (req, res, next) => {
  try {
    const cachedHubs = cache.get(HUBS_CACHE_KEY);

    if (cachedHubs) {
      res.set("X-Cache", "HIT");
      return res.status(200).json({
        success: true,
        message: "Hubs retrieved successfully",
        hubs: cachedHubs,
        data: cachedHubs,
      });
    }

    const hubs = await Hub.find().sort({ name: 1 });
    cache.set(HUBS_CACHE_KEY, hubs, 60);

    res.set("X-Cache", "MISS");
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

    // Invalidate hubs cache only after successful DB update
    cache.del(HUBS_CACHE_KEY);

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
