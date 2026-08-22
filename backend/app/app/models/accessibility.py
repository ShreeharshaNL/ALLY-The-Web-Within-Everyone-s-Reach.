import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, Boolean, Float, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from app.core.database import Base

class AccessibilityPreference(Base):
    __tablename__ = "accessibility_preferences"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String, ForeignKey("users.id"), nullable=False, unique=True)
    high_contrast = Column(Boolean, default=False)
    large_text = Column(Boolean, default=False)
    voice_speed = Column(Float, default=1.0)
    voice_pitch = Column(Float, default=1.0)
    preferred_speech_lang = Column(String, default="en-IN")
    auto_read_page_on_load = Column(Boolean, default=False)
    show_focus_ring = Column(Boolean, default=True)
    focus_ring_color = Column(String, default="#f59e0b")
    audio_feedback_enabled = Column(Boolean, default=True)
    keyboard_shortcuts_enabled = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))

    user = relationship("User", back_populates="accessibility")
