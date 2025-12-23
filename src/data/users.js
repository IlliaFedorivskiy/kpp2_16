// src/data/users.js

let users = [
  {
    id: 1,
    username: "admin",
    email: "admin@example.com",
    password: "admin123",
    role: "admin",
    createdAt: "2024-01-01T10:00:00Z"
  },
  {
    id: 2,
    username: "user1",
    email: "user1@example.com",
    password: "password123",
    role: "user",
    createdAt: "2024-01-02T11:30:00Z"
  }
];

// Зберігаємо токени (імітація авторизації)
const tokens = {};

// Хелпер: прибрати пароль з об’єкта
function withoutPassword(user) {
  if (!user) return null;
  const { password, ...rest } = user;
  return rest;
}

const userModel = {
  getAll: () => users.map(withoutPassword),

  findById: (id) => withoutPassword(users.find(u => u.id === Number(id))),

  // Повертає з паролем (потрібно для login)
  findByEmail: (email) => users.find(u => u.email === email),

  create: ({ username, email, password }) => {
    const newId = users.length ? Math.max(...users.map(u => u.id)) + 1 : 1;

    const newUser = {
      id: newId,
      username,
      email,
      password,
      role: "user",
      createdAt: new Date().toISOString()
    };

    users.push(newUser);
    return withoutPassword(newUser);
  },

  checkPassword: (user, password) => user.password === password,

  saveToken: (userId, token) => {
    tokens[String(userId)] = token;
  },

  verifyToken: (token) => {
    const userId = Object.keys(tokens).find(id => tokens[id] === token);
    if (!userId) return null;
    return userModel.findById(userId);
  }
};

module.exports = userModel;
