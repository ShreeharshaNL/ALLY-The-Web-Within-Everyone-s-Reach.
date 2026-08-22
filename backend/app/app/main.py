"""
ALLY Backend API Service
Tagline: "The Web, Within Everyone's Reach."

FastAPI entrypoint providing REST endpoints for:
- Google OAuth 2.0 and JWT user session management
- Page & form DOM structure analysis with anti-bypass security detection
- Gemini AI task planning, legal jargon simplification, and intent understanding
- Citizen profile, accessibility preferences, and GDPR-compliant privacy management
- Task session audit logging with automatic PII masking
"""

from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.core.database import engine, Base
import app.models  # Import all SQLAlchemy models to register them with Base.metadata
from app.auth.routes import router as auth_router
from app.users.routes import router as users_router
from app.analysis.routes import router as analysis_router
from app.ai.routes import router as ai_router
from app.tasks.routes import router as tasks_router
from app.speech.routes import router as speech_router
from app.ocr.routes import router as ocr_router
from app.ws.voice_agent import router as voice_agent_router

@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Application lifespan manager:
    Initializes database tables on startup and cleans up connection pools on shutdown.
    """
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    yield
    await engine.dispose()

app = FastAPI(
    title="ALLY API",
    version=settings.VERSION,
    description="ALLY — The Web, Within Everyone's Reach. AI Accessibility Assistant Backend API for Indian Digital Services",
    lifespan=lifespan
)

# Cross-Origin Resource Sharing (CORS) Middleware
# Enables communication with Vite web client, localhost dev environments, and Chrome Extension Manifest V3
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# API Version 1 Route Registrations
app.include_router(auth_router, prefix="/api/v1")
app.include_router(users_router, prefix="/api/v1")
app.include_router(analysis_router, prefix="/api/v1")
app.include_router(ai_router, prefix="/api/v1")
app.include_router(tasks_router, prefix="/api/v1")
app.include_router(speech_router, prefix="/api/v1")
app.include_router(ocr_router, prefix="/api/v1")
# Voice agent WebSocket — new canonical path (/ws/agent) + legacy shim (/ws/voice-agent)
app.include_router(voice_agent_router)

@app.get("/")
async def root():
    """Root metadata endpoint verifying service availability and documentation path"""
    return {
        "name": "ALLY API",
        "tagline": "The Web, Within Everyone's Reach.",
        "status": "online",
        "version": settings.VERSION,
        "docs": "/docs"
    }

@app.get("/health")
async def health():
    """Liveness probe health check for monitoring and container orchestration"""
    return {"status": "healthy"}
