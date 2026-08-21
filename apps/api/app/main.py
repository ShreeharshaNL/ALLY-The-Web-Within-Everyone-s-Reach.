from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.core.database import engine, Base
from app.auth.routes import router as auth_router
from app.users.routes import router as users_router
from app.analysis.routes import router as analysis_router
from app.ai.routes import router as ai_router
from app.tasks.routes import router as tasks_router
from app.speech.routes import router as speech_router

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Initialize DB tables on startup
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    yield
    # Shutdown logic if any
    await engine.dispose()

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="Relay AI Accessibility Assistant Backend API for Indian Digital Services",
    lifespan=lifespan
)

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # Supports local dev, web apps, and Chrome Extensions
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(auth_router, prefix="/api/v1")
app.include_router(users_router, prefix="/api/v1")
app.include_router(analysis_router, prefix="/api/v1")
app.include_router(ai_router, prefix="/api/v1")
app.include_router(tasks_router, prefix="/api/v1")
app.include_router(speech_router, prefix="/api/v1")

@app.get("/")
async def root():
    return {
        "name": "Relay API",
        "tagline": "Technology that meets you halfway.",
        "status": "online",
        "version": settings.VERSION,
        "docs": "/docs"
    }

@app.get("/health")
async def health():
    return {"status": "healthy"}
