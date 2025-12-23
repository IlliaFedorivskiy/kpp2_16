// src/routes/auth.js
const express = require("express");
const router = express.Router();

const userModel = require("../data/users");
const {
  registerValidation,
  loginValidation,
  validateRequest
} = require("../middleware/validationMiddleware");

// Генерація простого токена
const generateToken = (userId) => `fake-jwt-${userId}-${Date.now()}`;

// Middleware: перевірка токена
function auth(req, res, next) {
  const header = req.headers["authorization"];
  const token = header && header.split(" ")[1];

  if (!token) return res.status(401).json({ success: false, message: "Токен не надано" });

  const user = userModel.verifyToken(token);
  if (!user) return res.status(401).json({ success: false, message: "Невірний токен" });

  req.user = user;
  next();
}

// POST /api/auth/register
router.post("/register", registerValidation, validateRequest, (req, res) => {
  const { username, email, password } = req.body;

  const exists = userModel.findByEmail(email);
  if (exists) {
    return res.status(400).json({ success: false, message: "Email вже використовується" });
  }

  const newUser = userModel.create({ username, email, password });
  const token = generateToken(newUser.id);
  userModel.saveToken(newUser.id, token);

  res.status(201).json({
    success: true,
    message: "Користувача зареєстровано",
    token,
    user: newUser
  });
});

// POST /api/auth/login
router.post("/login", loginValidation, validateRequest, (req, res) => {
  const { email, password } = req.body;

  const user = userModel.findByEmail(email);
  if (!user || !userModel.checkPassword(user, password)) {
    return res.status(401).json({ success: false, message: "Невірний email або пароль" });
  }

  const token = generateToken(user.id);
  userModel.saveToken(user.id, token);

  res.json({
    success: true,
    message: "Успішний вхід",
    token,
    user: { id: user.id, username: user.username, email: user.email, role: user.role, createdAt: user.createdAt }
  });
});

// GET /api/auth/profile
router.get("/profile", auth, (req, res) => {
  res.json({ success: true, user: req.user });
});

// GET /api/auth/users (тільки admin)
router.get("/users", auth, (req, res) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({ success: false, message: "Недостатньо прав" });
  }
  const all = userModel.getAll();
  res.json({ success: true, count: all.length, users: all });
});

module.exports = router;
