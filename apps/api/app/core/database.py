import sqlite3
import json
import os
from typing import Dict, Any, Optional
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy.orm import declarative_base
from app.core.config import settings

# ─────────────────────────────────────────────────────────────────────────────
# 1. Main Application Database (SQLAlchemy Async Setup)
# ─────────────────────────────────────────────────────────────────────────────

db_url = settings.DATABASE_URL
if db_url.startswith("sqlite:///"):
    db_url = db_url.replace("sqlite:///", "sqlite+aiosqlite:///")
elif db_url.startswith("postgresql://"):
    db_url = db_url.replace("postgresql://", "postgresql+asyncpg://")

engine = create_async_engine(
    db_url,
    echo=False,
    future=True,
    connect_args={"check_same_thread": False} if "sqlite" in db_url else {}
)

AsyncSessionLocal = async_sessionmaker(
    bind=engine,
    class_=AsyncSession,
    expire_on_commit=False,
    autocommit=False,
    autoflush=False
)

Base = declarative_base()

async def get_db():
    async with AsyncSessionLocal() as session:
        try:
            yield session
            await session.commit()
        except Exception:
            await session.rollback()
            raise
        finally:
            await session.close()


# ─────────────────────────────────────────────────────────────────────────────
# 2. Coworker Session Memory (Synchronous SQLite for websocket fast-loop)
# ─────────────────────────────────────────────────────────────────────────────

DB_FILE = "./relay_coworker_memory.db"

def init_db():
    """
    Synchronously initialize the local SQLite database.
    Since active memory operations are inside high-frequency WebSocket handlers,
    using standard SQLite connection avoids async/await context switching overhead.
    """
    conn = sqlite3.connect(DB_FILE)
    cursor = conn.cursor()
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS session_memory (
            session_id TEXT PRIMARY KEY,
            form_state TEXT,
            extracted_memory TEXT,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)
    conn.commit()
    conn.close()

def save_session_state(session_id: str, form_state: Dict[str, Any], extracted_memory: Dict[str, Any]):
    conn = sqlite3.connect(DB_FILE)
    cursor = conn.cursor()
    cursor.execute("""
        INSERT INTO session_memory (session_id, form_state, extracted_memory, updated_at)
        VALUES (?, ?, ?, CURRENT_TIMESTAMP)
        ON CONFLICT(session_id) DO UPDATE SET
            form_state=excluded.form_state,
            extracted_memory=excluded.extracted_memory,
            updated_at=CURRENT_TIMESTAMP
    """, (session_id, json.dumps(form_state), json.dumps(extracted_memory)))
    conn.commit()
    conn.close()

def get_session_state(session_id: str) -> Optional[Dict[str, Any]]:
    conn = sqlite3.connect(DB_FILE)
    cursor = conn.cursor()
    cursor.execute("SELECT form_state, extracted_memory FROM session_memory WHERE session_id = ?", (session_id,))
    row = cursor.fetchone()
    conn.close()
    if row:
        return {
            "form_state": json.loads(row[0]),
            "extracted_memory": json.loads(row[1])
        }
    return None

def clear_session_state(session_id: str):
    conn = sqlite3.connect(DB_FILE)
    cursor = conn.cursor()
    cursor.execute("DELETE FROM session_memory WHERE session_id = ?", (session_id,))
    conn.commit()
    conn.close()

# Initialize DB on import
init_db()
