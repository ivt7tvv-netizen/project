
import sqlite3

connection = sqlite3.connect("backend/app/db/users.db")

tables = ["users", "locations", "sensors", "readings"]

print("Перевірка бази даних:")

for table in tables:
    result = connection.execute(
        f"SELECT COUNT(*) FROM {table}"
    ).fetchone()

    print(f"{table}: {result[0]} записів")

connection.close()
