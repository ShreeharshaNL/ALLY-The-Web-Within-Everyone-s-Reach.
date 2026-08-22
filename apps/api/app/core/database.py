"""
ALLY Database Layer
──────────────────
Dual database setup:
  1. SQLAlchemy async engine → relay.db   (users, profiles, accessibility, privacy, tasks)
  2. Synchronous sqlite3    → relay_coworker_memory.db  (WebSocket session state)

The coworker memory uses raw sqlite3 (no ORM) intentionally — it lives inside
a hot WebSocket receive-loop and must never block on async overhead.
"""

import sqlite3
import json
import os
from typing import Dict, Any, Optional

from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy.orm import declarative_base

from app.core.config import settings

# ─────────────────────────────────────────────────────────────────────────────
# 1.  Main App Database — SQLAlchemy Async (relay.db)
# ─────────────────────────────────────────────────────────────────────────────

db_url = settings.DATABASE_URL

# Upgrade plain sqlite:/// → sqlite+aiosqlite:/// for async driver
if db_url.startswith("sqlite:///"):
    db_url = db_url.replace("sqlite:///", "sqlite+aiosqlite:///")
elif db_url.startswith("postgresql://"):
    db_url = db_url.replace("postgresql://", "postgresql+asyncpg://")

engine = create_async_engine(
    db_url,
    echo=False,
    future=True,
    connect_args={"check_same_thread": False} if "sqlite" in db_url else {},
)

AsyncSessionLocal = async_sessionmaker(
    bind=engine,
    class_=AsyncSession,
    expire_on_commit=False,
    autocommit=False,
    autoflush=False,
)

Base = declarative_base()


async def get_db():
    """FastAPI dependency that yields an async SQLAlchemy session."""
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
# 2.  Coworker Session Memory — Synchronous SQLite (relay_coworker_memory.db)
# ─────────────────────────────────────────────────────────────────────────────

_MEMORY_DB = os.path.join(
    os.path.dirname(os.path.abspath(__file__)),
    "..", "..", "..", "relay_coworker_memory.db"
)
_MEMORY_DB = os.path.normpath(_MEMORY_DB)


def init_db() -> None:
    """
    Idempotently create the coworker session-memory table.
    Called once on module import — safe to call multiple times.

    Schema
    ──────
    session_id       TEXT  PRIMARY KEY
    user_id          TEXT              (nullable — anonymous sessions supported)
    form_state       TEXT  JSON blob   (list of live DOM field descriptors)
    extracted_memory TEXT  JSON blob   (field_id → confirmed value map)
    mode             TEXT              ('voice' | 'chat')
    updated_at       TIMESTAMP
    """
    conn = sqlite3.connect(_MEMORY_DB)
    try:
        conn.execute("""
            CREATE TABLE IF NOT EXISTS session_memory (
                session_id       TEXT PRIMARY KEY,
                user_id          TEXT,
                form_state       TEXT  NOT NULL DEFAULT '[]',
                extracted_memory TEXT  NOT NULL DEFAULT '{}',
                mode             TEXT  NOT NULL DEFAULT 'voice',
                updated_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)
        conn.commit()
    finally:
        conn.close()


def save_session_state(
    session_id: str,
    form_state: Any,
    extracted_memory: Dict[str, Any],
    user_id: Optional[str] = None,
    mode: str = "voice",
) -> None:
    conn = sqlite3.connect(_MEMORY_DB)
    try:
        conn.execute(
            """
            INSERT INTO session_memory
                (session_id, user_id, form_state, extracted_memory, mode, updated_at)
            VALUES (?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
            ON CONFLICT(session_id) DO UPDATE SET
                form_state       = excluded.form_state,
                extracted_memory = excluded.extracted_memory,
                mode             = excluded.mode,
                updated_at       = CURRENT_TIMESTAMP
            """,
            (
                session_id,
                user_id,
                json.dumps(form_state, ensure_ascii=False),
                json.dumps(extracted_memory, ensure_ascii=False),
                mode,
            ),
        )
        conn.commit()
    finally:
        conn.close()


def get_session_state(session_id: str) -> Optional[Dict[str, Any]]:
    conn = sqlite3.connect(_MEMORY_DB)
    try:
        row = conn.execute(
            "SELECT form_state, extracted_memory, mode, user_id FROM session_memory WHERE session_id = ?",
            (session_id,),
        ).fetchone()
    finally:
        conn.close()

    if row:
        return {
            "form_state":       json.loads(row[0]),
            "extracted_memory": json.loads(row[1]),
            "mode":             row[2],
            "user_id":          row[3],
        }
    return None


def clear_session_state(session_id: str) -> None:
    conn = sqlite3.connect(_MEMORY_DB)
    try:
        conn.execute("DELETE FROM session_memory WHERE session_id = ?", (session_id,))
        conn.commit()
    finally:
        conn.close()


# Initialise on import
init_db()
