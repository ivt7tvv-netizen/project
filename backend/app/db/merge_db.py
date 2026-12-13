
import sqlite3
from pathlib import Path

DB_DIR = Path(__file__).parent
USERS_DB = DB_DIR / "users.db"
MEAS_DB = DB_DIR / "measurement.sqlite"


def main():
    conn = sqlite3.connect(USERS_DB)
    cursor = conn.cursor()

    try:
        cursor.execute("ATTACH DATABASE ? AS meas", (str(MEAS_DB),))

        tables = cursor.execute("""
            SELECT name, sql
            FROM meas.sqlite_master
            WHERE type = 'table'
              AND name NOT LIKE 'sqlite_%'
            ORDER BY CASE name
                WHEN 'locations' THEN 1
                WHEN 'sensors' THEN 2
                WHEN 'readings' THEN 3
                ELSE 4
            END
        """).fetchall()

        for name, create_sql in tables:
            print(f"Обробляю таблицю: {name}")

            exists = cursor.execute("""
                SELECT 1
                FROM main.sqlite_master
                WHERE type = 'table' AND name = ?
            """, (name,)).fetchone()

            if not exists:
                cursor.execute(create_sql)
                print(f"Створено таблицю {name}")

            cursor.execute(
                f'INSERT OR IGNORE INTO main."{name}" '
                f'SELECT * FROM meas."{name}"'
            )
            print(f"Дані таблиці {name} скопійовано")

        conn.commit()
        print("\nОб'єднання баз даних завершено успішно!")

    finally:
        conn.close()


if __name__ == "__main__":
    main()
