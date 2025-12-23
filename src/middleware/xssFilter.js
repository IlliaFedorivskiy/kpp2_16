// src/middleware/xssFilter.js
const { JSDOM } = require("jsdom");
const createDOMPurify = require("dompurify");

const window = new JSDOM("").window;
const DOMPurify = createDOMPurify(window);

// ✅ Перевірка Content-Type для POST/PUT/PATCH
function validateContentType(req, res, next) {
  const methods = ["POST", "PUT", "PATCH"];
  if (!methods.includes(req.method)) return next();

  const ct = req.headers["content-type"] || "";
  if (!ct.includes("application/json")) {
    return res.status(415).json({
      success: false,
      message: "Непідтримуваний Content-Type. Використовуй application/json"
    });
  }
  next();
}

// ✅ Очистка вихідного JSON від XSS (на випадок, якщо десь проскочило)
function xssFilterOutput(req, res, next) {
  const oldJson = res.json.bind(res);

  res.json = (data) => {
    const sanitize = (v) => {
      if (typeof v === "string") {
        return DOMPurify.sanitize(v, { ALLOWED_TAGS: [], ALLOWED_ATTR: [] });
      }
      if (Array.isArray(v)) return v.map(sanitize);
      if (v && typeof v === "object") {
        const out = {};
        for (const k of Object.keys(v)) out[k] = sanitize(v[k]);
        return out;
      }
      return v;
    };

    return oldJson(sanitize(data));
  };

  next();
}

module.exports = { validateContentType, xssFilterOutput };
