import sqlite3
from pathlib import Path
from werkzeug.security import generate_password_hash

DB_PATH = Path(__file__).parent.parent / "expense_tracker.db"

def get_db():
    """Return a SQLite connection with Row factory and foreign keys enabled."""
    conn = sqlite3.connect(DB_PATH, detect_types=sqlite3.PARSE_DECLTYPES)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    return conn

def init_db():
    """Create users and expenses tables if they do not exist."""
    conn = get_db()
    try:
        conn.executescript("""
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                email TEXT UNIQUE NOT NULL,
                password_hash TEXT NOT NULL,
                created_at TEXT DEFAULT (datetime('now'))
            );

            CREATE TABLE IF NOT EXISTS expenses (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                amount REAL NOT NULL,
                category TEXT NOT NULL,
                date TEXT NOT NULL,
                description TEXT,
                created_at TEXT DEFAULT (datetime('now')),
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            );
        """)
        conn.commit()
    finally:
        conn.close()

def seed_db():
    """Insert demo user and 8 sample expenses across all fixed categories if not already seeded."""
    conn = get_db()
    try:
        cursor = conn.execute("SELECT COUNT(*) AS cnt FROM users")
        if cursor.fetchone()["cnt"] > 0:
            return  # Already seeded

        password_hash = generate_password_hash("demo123")
        
        cursor = conn.execute(
            """
            INSERT INTO users (name, email, password_hash, created_at)
            VALUES (?, ?, ?, datetime('now'))
            """,
            ("Demo User", "demo@spendly.com", password_hash)
        )
        user_id = cursor.lastrowid

        sample_expenses = [
            (user_id, 450.00, 'Food', '2026-03-01', 'Lunch with colleagues'),
            (user_id, 1200.00, 'Transport', '2026-03-02', 'Monthly metro pass'),
            (user_id, 2500.00, 'Bills', '2026-03-03', 'Electricity and water'),
            (user_id, 800.00, 'Health', '2026-03-05', 'Pharmacy and vitamins'),
            (user_id, 1500.00, 'Entertainment', '2026-03-07', 'Concert tickets'),
            (user_id, 3200.00, 'Shopping', '2026-03-10', 'New shoes'),
            (user_id, 600.00, 'Other', '2026-03-12', 'Gift for friend'),
            (user_id, 350.00, 'Food', '2026-03-14', 'Grocery run')
        ]

        conn.executemany(
            """
            INSERT INTO expenses (user_id, amount, category, date, description, created_at)
            VALUES (?, ?, ?, ?, ?, datetime('now'))
            """,
            sample_expenses
        )
        conn.commit()
    finally:
        conn.close()
