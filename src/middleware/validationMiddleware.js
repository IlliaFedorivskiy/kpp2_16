// src/middleware/validationMiddleware.js
const { body, validationResult } = require("express-validator");
const validator = require("validator");

// ✅ Валідація реєстрації
const registerValidation = [
  body("username")
    .trim()
    .isLength({ min: 3, max: 30 })
    .withMessage("username має бути 3-30 символів"),

  body("email")
    .trim()
    .isEmail()
    .withMessage("Некоректний email")
    .normalizeEmail(),

  body("password")
    .isLength({ min: 6, max: 50 })
    .withMessage("password має бути мінімум 6 символів")
];

// ✅ Валідація логіну
const loginValidation = [
  body("email")
    .trim()
    .isEmail()
    .withMessage("Некоректний email")
    .normalizeEmail(),

  body("password")
    .notEmpty()
    .withMessage("password обов’язковий")
];

// ✅ Валідація продукту (для POST/PUT)
const productValidation = [
  body("name")
    .optional()
    .trim()
    .isLength({ min: 2, max: 80 })
    .withMessage("name має бути 2-80 символів"),

  body("description")
    .optional()
    .trim()
    .isLength({ min: 2, max: 300 })
    .withMessage("description має бути 2-300 символів"),

  body("price")
    .optional()
    .isNumeric()
    .withMessage("price має бути числом"),

  body("category")
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage("category має бути 2-50 символів"),

  body("quantity")
    .optional()
    .isInt({ min: 0 })
    .withMessage("quantity має бути цілим числом >= 0")
];

// ✅ Перевірка результатів валідації
function validateRequest(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: "Помилка валідації",
      errors: errors.array()
    });
  }
  next();
}

// ✅ Простий захист від NoSQL-ін’єкцій (прибираємо $ та . з ключів)
function preventNoSQLInjection(req, res, next) {
  const clean = (obj) => {
    if (!obj || typeof obj !== "object") return obj;
    for (const key of Object.keys(obj)) {
      // блокуємо ключі типу $gt, $ne і т.д. + вкладені
      if (key.includes("$") || key.includes(".")) {
        delete obj[key];
        continue;
      }
      clean(obj[key]);
    }
    return obj;
  };

  clean(req.body);
  clean(req.query);
  clean(req.params);

  next();
}

// ✅ Санітизація рядків (зайві пробіли + “очистка”)
function sanitizeInput(req, res, next) {
  const sanitizeValue = (v) => {
    if (typeof v !== "string") return v;

    // базова чистка
    let s = v.trim();
    s = validator.escape(s); // екранує < > " ' та інші спецсимволи
    return s;
  };

  const sanitizeObject = (obj) => {
    if (!obj || typeof obj !== "object") return;
    for (const k of Object.keys(obj)) {
      if (typeof obj[k] === "string") obj[k] = sanitizeValue(obj[k]);
      else if (typeof obj[k] === "object") sanitizeObject(obj[k]);
    }
  };

  sanitizeObject(req.body);
  sanitizeObject(req.query);
  sanitizeObject(req.params);

  next();
}

module.exports = {
  registerValidation,
  loginValidation,
  productValidation,
  validateRequest,
  preventNoSQLInjection,
  sanitizeInput
};
