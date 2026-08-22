from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from app.core.database import get_db
from app.models.user import User
from app.models.profile import Profile
from app.models.accessibility import AccessibilityPreference
from app.models.privacy import PrivacyPreference
from app.schemas.schemas import (
    UserProfileResponse, UserProfileUpdate,
    AccessibilityPreferencesResponse, AccessibilityPreferencesUpdate,
    PrivacySettingsResponse, PrivacySettingsUpdate
)
from app.auth.security import get_current_user

router = APIRouter(tags=["User Profile & Preferences"])

# --- Profile Endpoints ---
@router.get("/profile", response_model=UserProfileResponse)
async def get_profile(current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Profile).where(Profile.user_id == current_user.id))
    profile = result.scalars().first()
    if not profile:
        profile = Profile(user_id=current_user.id, full_name=current_user.full_name, email=current_user.email)
        db.add(profile)
        await db.commit()
        await db.refresh(profile)
    return profile

@router.put("/profile", response_model=UserProfileResponse)
async def update_profile(
    profile_data: UserProfileUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(select(Profile).where(Profile.user_id == current_user.id))
    profile = result.scalars().first()
    if not profile:
        profile = Profile(user_id=current_user.id)
        db.add(profile)
        
    update_dict = profile_data.model_dump(exclude_unset=True)
    for key, value in update_dict.items():
        setattr(profile, key, value)
        
    await db.commit()
    await db.refresh(profile)
    return profile

@router.delete("/profile")
async def delete_profile(current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Profile).where(Profile.user_id == current_user.id))
    profile = result.scalars().first()
    if profile:
        profile.full_name = None
        profile.dob = None
        profile.phone_number = None
        profile.address = None
        profile.city = None
        profile.district = None
        profile.state = None
        profile.pin_code = None
        await db.commit()
    return {"message": "Profile details cleared successfully"}

# --- Accessibility Preferences ---
@router.get("/accessibility", response_model=AccessibilityPreferencesResponse)
async def get_accessibility(current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(AccessibilityPreference).where(AccessibilityPreference.user_id == current_user.id))
    pref = result.scalars().first()
    if not pref:
        pref = AccessibilityPreference(user_id=current_user.id)
        db.add(pref)
        await db.commit()
        await db.refresh(pref)
    return pref

@router.put("/accessibility", response_model=AccessibilityPreferencesResponse)
async def update_accessibility(
    pref_data: AccessibilityPreferencesUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(select(AccessibilityPreference).where(AccessibilityPreference.user_id == current_user.id))
    pref = result.scalars().first()
    if not pref:
        pref = AccessibilityPreference(user_id=current_user.id)
        db.add(pref)
        
    update_dict = pref_data.model_dump(exclude_unset=True)
    for key, value in update_dict.items():
        setattr(pref, key, value)
        
    await db.commit()
    await db.refresh(pref)
    return pref

# --- Privacy Preferences ---
@router.get("/privacy", response_model=PrivacySettingsResponse)
async def get_privacy(current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(PrivacyPreference).where(PrivacyPreference.user_id == current_user.id))
    pref = result.scalars().first()
    if not pref:
        pref = PrivacyPreference(user_id=current_user.id)
        db.add(pref)
        await db.commit()
        await db.refresh(pref)
    return pref

@router.put("/privacy", response_model=PrivacySettingsResponse)
async def update_privacy(
    pref_data: PrivacySettingsUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(select(PrivacyPreference).where(PrivacyPreference.user_id == current_user.id))
    pref = result.scalars().first()
    if not pref:
        pref = PrivacyPreference(user_id=current_user.id)
        db.add(pref)
        
    update_dict = pref_data.model_dump(exclude_unset=True)
    for key, value in update_dict.items():
        setattr(pref, key, value)
        
    await db.commit()
    await db.refresh(pref)
    return pref

@router.delete("/privacy/data")
async def delete_all_user_data(current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    """
    Hard delete / GDPR wipe of all user data, sessions, and profile.
    """
    await db.delete(current_user)
    await db.commit()
    return {"message": "All user data, task logs, and profile records permanently deleted."}
