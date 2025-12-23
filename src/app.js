// src/app.js
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");

const authRoutes = require("./routes/auth");
const productRoutes = require("./routes/products");

const { securityHeaders } = require("./middleware/securityMiddleware");
const { sanitizeInput, preventNoSQLInjection } = require("./middleware/validationMiddleware");
const { validateContentType, xssFilterOutput } = require("./middleware/xssFilter");

const app = express();

// базові middleware
app.use(helmet());
app.use(cors());
app.use(morgan("dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// security middleware
app.use(securityHeaders);
app.use(validateContentType);
app.use(preventNoSQLInjection);
app.use(sanitizeInput);
app.use(xssFilterOutput);

// routes
app.get("/", (req, res) => {
  res.json({
    message: "REST API на Express.js",
    endpoints: {
      status: "GET /api/status",
      products: "GET /api/products",
      auth: "POST /api/auth/register | POST /api/auth/login"
    }
  });
});

app.get("/api/status", (req, res) => {
  res.json({
    status: "online",
    uptime: process.uptime(),
    timestamp: new Date().toISOString()
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);

// 404 handler (без "*")
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Маршрут не знайдено"
  });
});

// error handler
app.use((err, req, res, next) => {
  console.error("Server error:", err.message);
  res.status(500).json({
    success: false,
    message: "Помилка на сервері"
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log("Сервер запущено");
  console.log(`http://localhost:${PORT}`);
});
