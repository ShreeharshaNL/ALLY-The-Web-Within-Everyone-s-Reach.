import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, Integer, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from app.core.database import Base

class TaskSession(Base):
    __tablename__ = "task_sessions"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String, ForeignKey("users.id"), nullable=True)
    url = Column(String, nullable=False)
    page_title = Column(String, nullable=True)
    goal = Column(String, nullable=False)
    goal_kannada = Column(String, nullable=True)
    total_steps = Column(Integer, default=0)
    steps_completed = Column(Integer, default=0)
    status = Column(String, default="completed")
    summary = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

    user = relationship("User", back_populates="tasks")
    actions = relationship("TaskAction", back_populates="task_session", cascade="all, delete-orphan")

class TaskAction(Base):
    __tablename__ = "task_actions"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    task_session_id = Column(String, ForeignKey("task_sessions.id"), nullable=False)
    action_type = Column(String, nullable=False)
    element_id = Column(String, nullable=True)
    element_label = Column(String, nullable=True)
    value_masked = Column(String, nullable=True)
    timestamp = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

    task_session = relationship("TaskSession", back_populates="actions")
