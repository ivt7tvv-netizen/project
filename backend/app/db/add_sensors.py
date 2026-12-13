import sqlite3
from pathlib import Path
from datetime import datetime, timedelta

DB_PATH = Path(__file__).parent / "users.db"

conn = sqlite3.connect(DB_PATH)
cursor = conn.cursor()

sensors = [
    (5, "SENSOR-005", "1.0", 2, "SN005", "Environment"),
    (6, "SENSOR-006", "1.0", 3, "SN006", "Environment")
]

cursor.executemany("""
    INSERT OR IGNORE INTO sensors
    (id, code, fw_version, location_id, serial, type)
    VALUES (?, ?, ?, ?, ?, ?)
""", sensors)

now = datetime.now().replace(microsecond=0)

for sensor_id in (5, 6):
    for i in range(24):
        timestamp = now - timedelta(hours=23 - i)

        cursor.execute("""
            INSERT INTO readings
            (sensor_id, ts, temperature_c, humidity_pct,
             voltage_v, co_ppm, light_lux, no2_ppb)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            sensor_id,
            timestamp.isoformat(timespec="seconds"),
            round(20 + sensor_id * 0.3 + i * 0.07, 2),
            round(38 + sensor_id + i * 0.4, 2),
            round(3.1 + i * 0.006, 3),
            round(0.25 + sensor_id * 0.04 + i * 0.012, 2),
            round(230 + i * 6 + sensor_id * 12, 2),
            round(10 + sensor_id + i * 0.5, 2)
        ))

conn.commit()
conn.close()

print("Датчики SENSOR-005 і SENSOR-006 додано.")