const notFoundHandler = (req, res, next) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.originalUrl}`,
  });
};

const errorHandler = (err, req, res, next) => {
  // Handle Mongoose ValidationError
  if (err.name === "ValidationError") {
    const errors = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors,
    });
  }

  // Handle MongoDB duplicate key errors (email, trackingId)
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0];
    let message = "Duplicate field value";
    if (field === "email") {
      message = "Email already registered";
    } else if (field === "trackingId") {
      message = "Tracking ID already exists";
    } else if (field) {
      message = `Duplicate value for ${field}`;
    }

    return res.status(409).json({
      success: false,
      message,
    });
  }

  // Handle invalid MongoDB ObjectId
  if (err.name === "CastError") {
    return res.status(400).json({
      success: false,
      message: "Invalid ID format",
    });
  }

  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    message: statusCode === 500 ? "Internal server error" : err.message,
  });
};

module.exports = { notFoundHandler, errorHandler };
