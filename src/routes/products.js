// src/routes/products.js
const express = require("express");
const router = express.Router();

const productModel = require("../data/products");
const userModel = require("../data/users");
const { productValidation, validateRequest } = require("../middleware/validationMiddleware");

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

// GET /api/products
router.get("/", (req, res) => {
  const result = productModel.getAll(req.query);
  res.json({
    success: true,
    count: result.products.length,
    total: result.total,
    page: result.page,
    totalPages: result.totalPages,
    hasNextPage: result.hasNextPage,
    hasPrevPage: result.hasPrevPage,
    data: result.products
  });
});

// GET /api/products/:id
router.get("/:id", (req, res) => {
  const product = productModel.findById(req.params.id);
  if (!product) return res.status(404).json({ success: false, message: "Продукт не знайдено" });
  res.json({ success: true, data: product });
});

// POST /api/products (token)
router.post("/", auth, productValidation, validateRequest, (req, res) => {
  const { name, description, price, category, quantity } = req.body;

  if (!name || !description || price === undefined || !category) {
    return res.status(400).json({ success: false, message: "Заповни обов’язкові поля" });
  }

  const created = productModel.create({
    name,
    description,
    price,
    category,
    quantity: quantity ?? 0,
    createdBy: req.user.id
  });

  res.status(201).json({ success: true, message: "Продукт створено", data: created });
});

// PUT /api/products/:id (token)
router.put("/:id", auth, productValidation, validateRequest, (req, res) => {
  const product = productModel.findById(req.params.id);
  if (!product) return res.status(404).json({ success: false, message: "Продукт не знайдено" });

  if (product.createdBy !== req.user.id && req.user.role !== "admin") {
    return res.status(403).json({ success: false, message: "Недостатньо прав" });
  }

  const updated = productModel.update(req.params.id, req.body);
  res.json({ success: true, message: "Продукт оновлено", data: updated });
});

// DELETE /api/products/:id (token)
router.delete("/:id", auth, (req, res) => {
  const product = productModel.findById(req.params.id);
  if (!product) return res.status(404).json({ success: false, message: "Продукт не знайдено" });

  if (product.createdBy !== req.user.id && req.user.role !== "admin") {
    return res.status(403).json({ success: false, message: "Недостатньо прав" });
  }

  const ok = productModel.delete(req.params.id);
  if (!ok) return res.status(500).json({ success: false, message: "Не вдалось видалити" });

  res.json({ success: true, message: "Продукт видалено" });
});

module.exports = router;
