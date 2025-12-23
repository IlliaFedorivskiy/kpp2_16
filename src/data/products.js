// src/data/products.js

let products = [
  {
    id: 1,
    name: "Ноутбук Dell XPS 13",
    description: "Потужний ультрабук з екраном 13 дюймів",
    price: 45000,
    category: "electronics",
    inStock: true,
    quantity: 15,
    createdBy: 1,
    createdAt: "2024-01-05T09:00:00Z"
  },
  {
    id: 2,
    name: "Смартфон iPhone 15",
    description: "Флагманський смартфон від Apple",
    price: 55000,
    category: "electronics",
    inStock: true,
    quantity: 25,
    createdBy: 2,
    createdAt: "2024-01-06T10:30:00Z"
  }
];

const productModel = {
  getAll: (query = {}) => {
    let list = [...products];

    // category
    if (query.category) {
      list = list.filter(p => p.category === query.category);
    }

    // inStock=true/false
    if (query.inStock !== undefined) {
      const want = String(query.inStock) === "true";
      list = list.filter(p => p.inStock === want);
    }

    // search
    if (query.search) {
      const s = String(query.search).toLowerCase();
      list = list.filter(p =>
        p.name.toLowerCase().includes(s) || p.description.toLowerCase().includes(s)
      );
    }

    // sort
    if (query.sort === "price_asc") list.sort((a, b) => a.price - b.price);
    if (query.sort === "price_desc") list.sort((a, b) => b.price - a.price);
    if (query.sort === "newest") list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    // pagination
    const page = Number(query.page || 1);
    const limit = Number(query.limit || 10);

    const total = list.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));

    const start = (page - 1) * limit;
    const end = start + limit;

    const data = list.slice(start, end);

    return {
      products: data,
      total,
      page,
      totalPages,
      hasNextPage: end < total,
      hasPrevPage: start > 0
    };
  },

  findById: (id) => products.find(p => p.id === Number(id)),

  create: (data) => {
    const newId = products.length ? Math.max(...products.map(p => p.id)) + 1 : 1;

    const quantity = Number(data.quantity ?? 0);

    const newProduct = {
      id: newId,
      name: data.name,
      description: data.description,
      price: Number(data.price),
      category: data.category,
      quantity,
      inStock: quantity > 0,
      createdBy: Number(data.createdBy),
      createdAt: new Date().toISOString()
    };

    products.push(newProduct);
    return newProduct;
  },

  update: (id, data) => {
    const idx = products.findIndex(p => p.id === Number(id));
    if (idx === -1) return null;

    products[idx] = { ...products[idx], ...data };

    // якщо оновили quantity — перерахувати inStock
    if (data.quantity !== undefined) {
      const q = Number(products[idx].quantity);
      products[idx].inStock = q > 0;
    }

    return products[idx];
  },

  delete: (id) => {
    const idx = products.findIndex(p => p.id === Number(id));
    if (idx === -1) return false;
    products.splice(idx, 1);
    return true;
  },

  getByUser: (userId) => products.filter(p => p.createdBy === Number(userId))
};

module.exports = productModel;
