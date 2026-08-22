from typing import List, Optional
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from app.core.database import get_db
from app.models.user import User
from app.models.task_session import TaskSession, TaskAction
from app.schemas.schemas import TaskSessionLogResponse
from app.auth.security import get_current_user_optional

router = APIRouter(prefix="/tasks", tags=["Task Sessions & Audit Logs"])

@router.post("", response_model=TaskSessionLogResponse)
async def create_task_session(
    payload: dict,
    current_user: Optional[User] = Depends(get_current_user_optional),
    db: AsyncSession = Depends(get_db)
):
    session = TaskSession(
        user_id=current_user.id if current_user else None,
        url=payload.get("url", "https://citizen-services.gov.in/demo"),
        page_title=payload.get("pageTitle", "Citizen Services Portal"),
        goal=payload.get("goal", "Apply for Certificate"),
        goal_kannada=payload.get("goalKannada", "ಪ್ರಮಾಣಪತ್ರಕ್ಕಾಗಿ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ"),
        total_steps=payload.get("totalSteps", 0),
        steps_completed=payload.get("stepsCompleted", 0),
        status=payload.get("status", "completed"),
        summary=payload.get("summary", "Assisted user with form completion.")
    )
    db.add(session)
    await db.commit()
    await db.refresh(session)
    return session

@router.get("", response_model=List[TaskSessionLogResponse])
async def list_task_sessions(
    current_user: Optional[User] = Depends(get_current_user_optional),
    db: AsyncSession = Depends(get_db)
):
    if current_user:
        result = await db.execute(
            select(TaskSession).where(TaskSession.user_id == current_user.id).order_by(TaskSession.created_at.desc()).limit(20)
        )
    else:
        result = await db.execute(
            select(TaskSession).order_by(TaskSession.created_at.desc()).limit(10)
        )
    return result.scalars().all()

@router.get("/{task_id}", response_model=TaskSessionLogResponse)
async def get_task_session(task_id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(TaskSession).where(TaskSession.id == task_id))
    session = result.scalars().first()
    if not session:
        raise HTTPException(status_code=404, detail="Task session not found")
    return session

@router.post("/{task_id}/confirm")
async def confirm_task_action(task_id: str, payload: dict, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(TaskSession).where(TaskSession.id == task_id))
    session = result.scalars().first()
    if session:
        session.status = "completed"
        session.summary = payload.get("summary", "Form submitted after explicit user confirmation.")
        await db.commit()
    return {"message": "Action confirmed and logged"}

@router.post("/{task_id}/cancel")
async def cancel_task_action(task_id: str, payload: dict, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(TaskSession).where(TaskSession.id == task_id))
    session = result.scalars().first()
    if session:
        session.status = "cancelled"
        session.summary = payload.get("summary", "Cancelled by user.")
        await db.commit()
    return {"message": "Action cancelled"}
