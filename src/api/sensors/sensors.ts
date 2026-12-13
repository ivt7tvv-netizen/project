
export interface ISensor {
  id: number;
  code: string;
  fw_version: string;
  location_id: number;
  serial: string;
  type: string;
}

export interface ISensorInfo {
  id: number;
  sensor_id: number;
  ts: string;
  temperature_c: number;
  humidity_pct: number;
  voltage_v: number;
  co_ppm: number;
  light_lux: number;
  no2_ppb: number;
}

const API_URL = "http://localhost:8000";

export async function fetchSensorsList(
  locationId: number
): Promise<ISensor[]> {
  const response = await fetch(
    `${API_URL}/api/sensors/all/location/${locationId}`
  );

  if (!response.ok) {
    throw new Error("Не вдалося завантажити датчики");
  }

  const result = await response.json();
  return result.data;
}

export async function fetchSensor(
  sensorId: number
): Promise<ISensorInfo[]> {
  const response = await fetch(
    `${API_URL}/api/sensors/sensor/${sensorId}`
  );

  if (!response.ok) {
    throw new Error("Не вдалося завантажити вимірювання");
  }

  const result = await response.json();
  return result.data;
}

export async function getData(
  sensorId: number,
  timeFrom: string,
  timeTo: string
): Promise<ISensorInfo[]> {
  const params = new URLSearchParams({
    sensor_id: String(sensorId),
    time_from: timeFrom,
    time_to: timeTo,
  });

  const response = await fetch(
    `${API_URL}/api/sensors/sensor?${params.toString()}`
  );

  if (!response.ok) {
    throw new Error("Не вдалося отримати дані за вибраний період");
  }

  const result = await response.json();
  return result.data;
}
