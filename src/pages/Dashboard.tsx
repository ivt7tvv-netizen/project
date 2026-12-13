import "./Dashboard.css";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from "recharts";

import { fetchLocations } from "../api/locations/locations";
import {
  fetchSensorsList,
  fetchSensor,
  getData,
} from "../api/sensors/sensors";

import type {
  ILocation,
  ISensors,
  ISensorInfo,
} from "../interfaces/sensors";

function toLocalDateTime(date: Date): string {
  const pad = (value: number) => String(value).padStart(2, "0");

  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

const initialTo = new Date();
const initialFrom = new Date(initialTo.getTime() - 24 * 60 * 60 * 1000);

const metrics = [
  { key: "temperature_c", name: "Температура", unit: "°C" },
  { key: "humidity_pct", name: "Вологість", unit: "%" },
  { key: "voltage_v", name: "Напруга", unit: "В" },
  { key: "co_ppm", name: "Вуглекислий газ CO", unit: "ppm" },
  { key: "light_lux", name: "Освітленість", unit: "lux" },
  { key: "no2_ppb", name: "Діоксид азоту NO₂", unit: "ppb" },
] as const;

function Dashboard() {
  const navigate = useNavigate();

  const [locations, setLocations] = useState<ILocation[]>([]);
  const [sensors, setSensors] = useState<ISensors[]>([]);
  const [locationId, setLocationId] = useState<number | "">("");
  const [sensorId, setSensorId] = useState<number | "">("");

  const [timeFrom, setTimeFrom] = useState(toLocalDateTime(initialFrom));
  const [timeTo, setTimeTo] = useState(toLocalDateTime(initialTo));

  const [readings, setReadings] = useState<ISensorInfo[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Завантаження місць розташування
  useEffect(() => {
    fetchLocations()
      .then((data) => {
        setLocations(data);
        if (data.length > 0) {
          setLocationId(data[0].id);
        }
      })
      .catch(() => setError("Не вдалося завантажити місця розташування"));
  }, []);

  // Завантаження датчиків вибраного місця
  useEffect(() => {
    if (locationId === "") return;

    setSensors([]);
    setSensorId("");
    setReadings([]);

    fetchSensorsList(locationId)
      .then((data) => {
        setSensors(data);
        if (data.length > 0) {
          setSensorId(data[0].id);
        }
      })
      .catch(() => setError("Не вдалося завантажити датчики"));
  }, [locationId]);

  
// Завантаження вимірювань вибраного датчика
useEffect(() => {
  if (sensorId === "") return;

 
  setLoading(true);
  setError("");

  fetchSensor(sensorId)
    .then((data) => {
           setReadings(data);
    })
    .catch((error) => {
      console.error("Помилка завантаження:", error);
      setError("Не вдалося завантажити вимірювання");
    })
    .finally(() => setLoading(false));
}, [sensorId]);


  // Фільтрація вимірювань за часом
  const handleFilter = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (sensorId === "") {
      setError("Спочатку виберіть датчик");
      return;
    }

    if (
      !timeFrom ||
      !timeTo ||
      new Date(timeFrom).getTime() > new Date(timeTo).getTime()
    ) {
      setError("Перевірте правильність часового проміжку");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const data = await getData(sensorId, timeFrom, timeTo);
      setReadings(data);
    } catch {
      setError("Не вдалося отримати дані за вибраний період");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  const chartData = readings.map((item) => ({
    ...item,
    time: new Date(item.ts).toLocaleTimeString("uk-UA", {
      hour: "2-digit",
      minute: "2-digit",
    }),
  }));

  return (
    <main className="dashboard">
      <header className="dashboard-header">
        <div>
          <h1>Панель вимірювань</h1>
          <p>Моніторинг показників датчиків</p>
        </div>

        <button className="logout-button" onClick={handleLogout}>
          Вийти з акаунта
        </button>
      </header>

      <section className="filter-panel">
        <h2>Параметри вимірювання</h2>

        <form onSubmit={handleFilter} className="filter-form">
          <label>
            Місце розташування
            <select
              value={locationId}
              onChange={(event) =>
                setLocationId(Number(event.target.value))
              }
            >
              {locations.map((location) => (
                <option key={location.id} value={location.id}>
                  {location.name}
                </option>
              ))}
            </select>
          </label>

          <label>
            Датчик
            <select
              value={sensorId}
              onChange={(event) =>
                setSensorId(Number(event.target.value))
              }
            >
              {sensors.map((sensor) => (
                <option key={sensor.id} value={sensor.id}>
                  {sensor.code}
                </option>
              ))}
            </select>
          </label>

          <label>
            Від
            <input
              type="datetime-local"
              step="1"
              value={timeFrom}
              onChange={(event) => setTimeFrom(event.target.value)}
            />
          </label>

          <label>
            До
            <input
              type="datetime-local"
              step="1"
              value={timeTo}
              onChange={(event) => setTimeTo(event.target.value)}
            />
          </label>

          <button type="submit" disabled={loading || sensorId === ""}>
            Показати
          </button>
        </form>
      </section>

      {error && <p className="error-message">{error}</p>}

      {loading && <p>Завантаження вимірювань...</p>}

      {!loading && (
        <section className="charts-section">
          <h2>Графіки вимірювань</h2>

          <p className="readings-count">
            Кількість отриманих вимірювань: {readings.length}
          </p>

          {readings.length === 0 ? (
            <p>За вибраний період вимірювань немає.</p>
          ) : (
            <div className="charts-grid">
              {metrics.map((metric) => (
                <article className="chart-card" key={metric.key}>
                  <h3>
                    {metric.name} ({metric.unit})
                  </h3>

                  <ResponsiveContainer width="100%" height={280}>
                    <LineChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="time" />
                      <YAxis domain={["auto", "auto"]} />
                      <Tooltip />
                      <Legend />
                      <Line
                        type="monotone"
                        dataKey={metric.key}
                        name={metric.name}
                        stroke="#2563eb"
                        strokeWidth={2}
                        dot={false}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </article>
              ))}
            </div>
          )}
        </section>
      )}
    </main>
  );
}

export default Dashboard;
