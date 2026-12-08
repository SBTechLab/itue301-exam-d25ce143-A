const validateParcel = (req, res, next) => {
  const { destinationCity, weightKg, serviceType } = req.body;

  if (typeof destinationCity !== "string" || destinationCity.trim().length === 0) {
    return res.status(400).json({
      success: false,
      message: "destinationCity must be a non-empty string",
    });
  }

  const weight = Number(weightKg);
  if (Number.isNaN(weight) || weight < 1 || weight > 100) {
    return res.status(400).json({
      success: false,
      message: "weightKg must be a valid number between 1 and 100",
    });
  }

  if (serviceType !== "standard" && serviceType !== "express") {
    return res.status(400).json({
      success: false,
      message: "serviceType must be either 'standard' or 'express'",
    });
  }

  next();
};

module.exports = validateParcel;
