const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const path = require("path");
const fs = require("fs");

const env = require("./config/env");
const errorHandler = require("./middleware/errorHandler");

// Route Handlers
const authRoutes = require("./routes/authRoutes");
const farmerRoutes = require("./routes/farmerRoutes");
const cropRoutes = require("./routes/cropRoutes");
const diagnosisRoutes = require("./routes/diagnosisRoutes");
const treatmentRoutes = require("./routes/treatmentRoutes");
const recoveryRoutes = require("./routes/recoveryRoutes");
const expertRoutes = require("./routes/expertRoutes");
const weatherRoutes = require("./routes/weatherRoutes");
const adminRoutes = require("./routes/adminRoutes");
const chatbotRoutes = require("./routes/chatbotRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const agriDataRoutes = require("./routes/agriDataRoutes");

const app = express();

// Security middleware
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
    contentSecurityPolicy: false,
  }),
);

// CORS configuration
app.use(cors());

// Request body limits
app.use(express.json({ limit: "10mb" }));
app.use(
  express.urlencoded({
    extended: true,
    limit: "10mb",
  }),
);

// HTTP request logging
if (process.env.NODE_ENV !== "test") {
  app.use(morgan("dev"));
}

// Uploaded images directory
const uploadPath = path.resolve(env.UPLOAD_DIR);

if (!fs.existsSync(uploadPath)) {
  fs.mkdirSync(uploadPath, { recursive: true });
}

// Serve uploaded images
app.use("/uploads", express.static(uploadPath));

// Frontend directory
const frontendPath = path.resolve(__dirname, "../../frontend");

// Serve frontend static files
app.use(express.static(frontendPath));

// API health check
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    status: "healthy",
    service: "AnnDataAI Backend",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/farmers", farmerRoutes);
app.use("/api/crops", cropRoutes);
app.use("/api/diagnosis", diagnosisRoutes);
app.use("/api/treatments", treatmentRoutes);
app.use("/api/recovery", recoveryRoutes);
app.use("/api/experts", expertRoutes);
app.use("/api/weather", weatherRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/chatbot", chatbotRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/agri-data", agriDataRoutes);

// API 404 handler
app.use((req, res, next) => {
  if (req.originalUrl.startsWith("/api/")) {
    return res.status(404).json({
      success: false,
      error: `Route not found: ${req.method} ${req.originalUrl}`,
    });
  }

  // Frontend fallback
  const indexPath = path.join(frontendPath, "index.html");

  if (fs.existsSync(indexPath)) {
    return res.sendFile(indexPath);
  }

  return res.status(404).json({
    success: false,
    error: "Frontend application not found.",
  });
});

// Central error handler (must remain last)
app.use(errorHandler);

module.exports = app;
