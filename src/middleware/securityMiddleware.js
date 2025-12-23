// src/middleware/securityMiddleware.js
function securityHeaders(req, res, next) {
  // Додаткові заголовки безпеки (helmet вже ставить частину, але це "підсилення")
  res.setHeader("X-Frame-Options", "DENY"); // захист від clickjacking
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.setHeader("Permissions-Policy", "geolocation=(), microphone=(), camera=()");
  next();
}

module.exports = { securityHeaders };
