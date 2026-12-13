
import sqlite3
from pathlib import Path
from datetime import datetime, timedelta

DB_DIR = Path(__file__).parent
USERS_DB = DB_DIR / "users.db"
MEAS_DB = DB_DIR / "measurement.sqlite"


def create_users_db():
    conn = sqlite3.connect(USERS_DB)
    cursor = conn.cursor()

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            email TEXT NOT NULL UNIQUE,
            password TEXT NOT NULL
        )
    """)

    conn.commit()
    conn.close()


def create_measurement_db():
    conn = sqlite3.connect(MEAS_DB)
    cursor = conn.cursor()

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS locations (
            id INTEGER PRIMARY KEY,
            name TEXT NOT NULL,
            description TEXT
        )
    """)

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS sensors (
            id INTEGER PRIMARY KEY,
            code TEXT NOT NULL,
            fw_version TEXT,
            location_id INTEGER NOT NULL,
            serial TEXT,
            type TEXT,
            FOREIGN KEY (location_id) REFERENCES locations(id)
        )
    """)

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS readings (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            sensor_id INTEGER NOT NULL,
            ts TEXT NOT NULL,
            temperature_c REAL,
            humidity_pct REAL,
            voltage_v REAL,
            co_ppm REAL,
            light_lux REAL,
            no2_ppb REAL,
            FOREIGN KEY (sensor_id) REFERENCES sensors(id)
        )
    """)

    cursor.execute("SELECT COUNT(*) FROM locations")
    if cursor.fetchone()[0] == 0:
        cursor.executemany(
            "INSERT INTO locations (id, name, description) VALUES (?, ?, ?)",
            [
                (1, "Аудиторія 101", "Навчальна аудиторія"),
                (2, "Лабораторія 202", "Вимірювальна лабораторія"),
                (3, "Коридор 1 поверх", "Загальний коридор")
            ]
        )

        cursor.executemany(
            """INSERT INTO sensors
            (id, code, fw_version, location_id, serial, type)
            VALUES (?, ?, ?, ?, ?, ?)""",
            [
                (1, "SENSOR-001", "1.0", 1, "SN001", "Environment"),
                (2, "SENSOR-002", "1.1", 1, "SN002", "Environment"),
                (3, "SENSOR-003", "1.0", 2, "SN003", "Environment"),
                (4, "SENSOR-004", "1.2", 3, "SN004", "Environment")
            ]
        )

        now = datetime.now().replace(microsecond=0)
        readings = []

        for sensor_id in range(1, 5):
            for i in range(24):
                timestamp = now - timedelta(hours=23 - i)
                readings.append((
                    sensor_id,
                    timestamp.isoformat(timespec="seconds"),
                    round(21 + sensor_id * 0.4 + i * 0.08, 2),
                    round(40 + sensor_id + i * 0.3, 2),
                    round(3.2 + i * 0.005, 3),
                    round(0.3 + sensor_id * 0.05 + i * 0.01, 2),
                    round(250 + i * 5 + sensor_id * 10, 2),
                    round(12 + sensor_id + i * 0.4, 2)
                ))

        cursor.executemany("""
            INSERT INTO readings
            (sensor_id, ts, temperature_c, humidity_pct,
             voltage_v, co_ppm, light_lux, no2_ppb)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """, readings)

    conn.commit()
    conn.close()


if __name__ == "__main__":
    create_users_db()
    create_measurement_db()
    print("Бази даних успішно створено!")
    print(f"База користувачів: {USERS_DB}")
    print(f"База вимірювань: {MEAS_DB}")
