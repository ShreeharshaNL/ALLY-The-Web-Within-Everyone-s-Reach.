import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, Boolean, Integer, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from app.core.database import Base

class PrivacyPreference(Base):
    __tablename__ = "privacy_preferences"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String, ForeignKey("users.id"), nullable=False, unique=True)
    allow_local_profile_cache = Column(Boolean, default=True)
    mask_sensitive_logs = Column(Boolean, default=True)
    collect_analytics = Column(Boolean, default=False)
    auto_delete_session_after_hours = Column(Integer, default=24)
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))

    user = relationship("User", back_populates="privacy")
