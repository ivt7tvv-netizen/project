
import express from "express";
import cors from "cors";
import { randomUUID } from "crypto";

const app = express();
const PORT = 8000;

app.use(cors());
app.use(express.json());

// Тимчасове сховище користувачів для лабораторної
const users = [];
const tokens = new Set();

// Перевірка роботи сервера
app.get("/api/health_check", (req, res) => {
  res.json({ message: "Сервер працює успішно!" });
});

// Реєстрація
app.post("/api/auth/register", (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({
      message: "Заповніть усі поля",
    });
  }

  const existingUser = users.find((user) => user.email === email);

  if (existingUser) {
    return res.status(409).json({
      message: "Такий користувач уже існує",
    });
  }

  users.push({ name, email, password });

  res.status(201).json({
    message: "Реєстрація успішна!",
  });
});

// Вхід
app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;

  const user = users.find(
    (item) => item.email === email && item.password === password
  );

  if (!user) {
    return res.status(401).json({
      message: "Неправильна пошта або пароль",
    });
  }

  const token = randomUUID();
  tokens.add(token);

  res.json({
    message: "Вхід успішний!",
    token,
    user: {
      name: user.name,
      email: user.email,
    },
  });
});

app.listen(PORT, () => {
  console.log(`Сервер запущено: http://localhost:${PORT}`);
});
