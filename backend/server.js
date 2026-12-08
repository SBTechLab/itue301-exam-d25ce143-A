require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const requestLogger = require("./middleware/requestLogger");
const { notFoundHandler, errorHandler } = require("./middleware/errorHandler");

const authRoutes = require("./routes/authRoutes");
const hubRoutes = require("./routes/hubRoutes");
const parcelRoutes = require("./routes/parcelRoutes");

const app = express();

// Connect to MongoDB
connectDB();

// Register event listeners once at startup
require("./listeners/notificationListener");

// 1. Global request logger
app.use(requestLogger);

// 2. JSON body parser
app.use(express.json());

// 3. CORS middleware
app.use(cors());

// 4. API routers
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/hubs", hubRoutes);
app.use("/api/v1/parcels", parcelRoutes);

// 5. 404 handler
app.use(notFoundHandler);

// 6. Global error handler (must be last)
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`SwiftParcel backend running on port ${PORT}`);
});
