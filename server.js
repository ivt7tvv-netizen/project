
import express from "express";
import cors from "cors";
import { randomUUID } from "crypto";
import db from "./backend/app/database.js";

const app = express();
const PORT = 8000;

app.use(cors());
app.use(express.json());

// Тимчасове сховище користувачів для лабораторної №7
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

// Отримання всіх місць розташування
app.get("/api/locations/all", (req, res) => {
  try {
    const data = db.prepare(
      "SELECT * FROM locations ORDER BY id"
    ).all();

    res.json({ data });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Отримання всіх датчиків
app.get("/api/sensors/all", (req, res) => {
  try {
    const data = db.prepare(
      "SELECT * FROM sensors ORDER BY id"
    ).all();

    res.json({ data });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Отримання датчиків за місцем розташування
app.get("/api/sensors/all/location/:location_id", (req, res) => {
  const locationId = Number(req.params.location_id);

  if (!Number.isInteger(locationId) || locationId <= 0) {
    return res.status(400).json({ message: "Некоректний ID місця" });
  }

  try {
    const data = db.prepare(
      "SELECT * FROM sensors WHERE location_id = ? ORDER BY id"
    ).all(locationId);

    res.json({ data });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Отримання інформації про датчик та його вимірювань
app.get("/api/sensors/sensor/:sensor_id", (req, res) => {
  const sensorId = Number(req.params.sensor_id);

  if (!Number.isInteger(sensorId) || sensorId <= 0) {
    return res.status(400).json({ message: "Некоректний ID датчика" });
  }

  try {
    const sensor = db.prepare(
      "SELECT * FROM sensors WHERE id = ?"
    ).get(sensorId);

    if (!sensor) {
      return res.status(404).json({ message: "Датчик не знайдено" });
    }

    const data = db.prepare(
      "SELECT * FROM readings WHERE sensor_id = ? ORDER BY ts"
    ).all(sensorId);

    res.json({ data });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Отримання вимірювань за датчиком та часовим проміжком
app.get("/api/sensors/sensor", (req, res) => {
  const sensorId = Number(req.query.sensor_id);
  const timeFrom = req.query.time_from;
  const timeTo = req.query.time_to;

  if (!Number.isInteger(sensorId) || sensorId <= 0) {
    return res.status(400).json({ message: "Некоректний ID датчика" });
  }

  if (!timeFrom || !timeTo) {
    return res.status(400).json({
      message: "Потрібно вказати time_from і time_to",
    });
  }

  if (
    Number.isNaN(Date.parse(timeFrom)) ||
    Number.isNaN(Date.parse(timeTo)) ||
    Date.parse(timeFrom) > Date.parse(timeTo)
  ) {
    return res.status(400).json({
      message: "Некоректний часовий проміжок",
    });
  }

  try {
    const data = db.prepare(`
      SELECT * FROM readings
      WHERE sensor_id = ?
        AND ts >= ?
        AND ts <= ?
      ORDER BY ts
    `).all(sensorId, timeFrom, timeTo);

    res.json({ data });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`Сервер запущено: http://localhost:${PORT}`);
});
