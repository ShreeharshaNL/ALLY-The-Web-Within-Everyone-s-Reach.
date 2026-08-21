import httpx
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from app.core.config import settings
from app.core.database import get_db
from app.models.user import User
from app.models.profile import Profile
from app.models.accessibility import AccessibilityPreference
from app.models.privacy import PrivacyPreference
from app.schemas.schemas import GoogleAuthRequest, TokenResponse, UserResponse
from app.auth.security import create_access_token, get_current_user

router = APIRouter(prefix="/auth", tags=["Authentication"])

async def get_or_create_user(db: AsyncSession, email: str, full_name: str = None, avatar_url: str = None, google_id: str = None) -> User:
    result = await db.execute(select(User).where(User.email == email))
    user = result.scalars().first()
    
    if not user:
        user = User(
            email=email,
            full_name=full_name or email.split("@")[0].title(),
            avatar_url=avatar_url or "https://api.dicebear.com/7.x/avataaars/svg?seed=" + email,
            google_id=google_id
        )
        db.add(user)
        await db.flush()
        
        # Initialize default profile with Indian demo defaults if Rahul Kumar
        is_demo_rahul = "rahul" in email.lower() or "demo" in email.lower()
        profile = Profile(
            user_id=user.id,
            full_name=user.full_name or "Rahul Kumar",
            dob="2000-03-12" if is_demo_rahul else None,
            gender="male" if is_demo_rahul else None,
            phone_number="9876543210" if is_demo_rahul else None,
            email=user.email,
            address="14th Cross, Kuvempunagar" if is_demo_rahul else None,
            city="Mysuru" if is_demo_rahul else None,
            district="Mysuru" if is_demo_rahul else None,
            state="Karnataka" if is_demo_rahul else None,
            pin_code="570023" if is_demo_rahul else None,
            preferred_language="kn-IN" if is_demo_rahul else "en-IN"
        )
        db.add(profile)
        
        # Initialize accessibility preferences
        accessibility = AccessibilityPreference(
            user_id=user.id,
            high_contrast=False,
            large_text=False,
            voice_speed=1.0,
            voice_pitch=1.0,
            preferred_speech_lang="kn-IN" if is_demo_rahul else "en-IN",
            auto_read_page_on_load=False,
            show_focus_ring=True,
            focus_ring_color="#f59e0b",
            audio_feedback_enabled=True,
            keyboard_shortcuts_enabled=True
        )
        db.add(accessibility)
        
        # Initialize privacy settings
        privacy = PrivacyPreference(
            user_id=user.id,
            allow_local_profile_cache=True,
            mask_sensitive_logs=True,
            collect_analytics=False,
            auto_delete_session_after_hours=24
        )
        db.add(privacy)
        await db.commit()
        await db.refresh(user)
    else:
        # Update details if changed
        if full_name and user.full_name != full_name:
            user.full_name = full_name
        if avatar_url and user.avatar_url != avatar_url:
            user.avatar_url = avatar_url
        if google_id and not user.google_id:
            user.google_id = google_id
        await db.commit()
        await db.refresh(user)
        
    return user

@router.post("/google", response_model=TokenResponse)
async def google_auth(auth_data: GoogleAuthRequest, db: AsyncSession = Depends(get_db)):
    """
    Authenticate using Google OAuth token or fallback payload.
    Verifies token with Google OAuth2 endpoints when credential is provided.
    """
    email = auth_data.email
    name = auth_data.name
    avatar_url = auth_data.avatar_url
    google_id = None
    
    # If Google credential token is sent and Google Client ID is configured, verify with Google
    if auth_data.credential and settings.GOOGLE_CLIENT_ID:
        try:
            async with httpx.AsyncClient() as client:
                resp = await client.get(
                    f"https://oauth2.googleapis.com/tokeninfo?id_token={auth_data.credential}"
                )
                if resp.status_code == 200:
                    token_info = resp.json()
                    email = token_info.get("email")
                    name = token_info.get("name")
                    avatar_url = token_info.get("picture")
                    google_id = token_info.get("sub")
                else:
                    raise HTTPException(
                        status_code=status.HTTP_401_UNAUTHORIZED,
                        detail="Invalid Google OAuth token"
                    )
        except Exception as e:
            if not email:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"OAuth verification error: {str(e)}"
                )
    
    if not email:
        email = "demo.user@relay-accessibility.in"
        name = name or "Rahul Kumar"
        avatar_url = avatar_url or "https://api.dicebear.com/7.x/avataaars/svg?seed=Rahul"

    user = await get_or_create_user(db, email=email, full_name=name, avatar_url=avatar_url, google_id=google_id)
    token = create_access_token({"sub": user.id, "email": user.email})
    
    return TokenResponse(
        access_token=token,
        token_type="bearer",
        user={
            "id": user.id,
            "email": user.email,
            "full_name": user.full_name,
            "avatar_url": user.avatar_url
        }
    )

@router.post("/mock-login", response_model=TokenResponse)
async def mock_login(auth_data: GoogleAuthRequest, db: AsyncSession = Depends(get_db)):
    """
    Instant Dev & Evaluation Login with preconfigured personas (e.g. Rahul Kumar, Priya Sharma).
    """
    email = auth_data.email or "rahul.kumar@relay.demo"
    name = auth_data.name or "Rahul Kumar"
    avatar = auth_data.avatar_url or "https://api.dicebear.com/7.x/avataaars/svg?seed=RahulKumar"
    
    user = await get_or_create_user(db, email=email, full_name=name, avatar_url=avatar)
    token = create_access_token({"sub": user.id, "email": user.email})
    
    return TokenResponse(
        access_token=token,
        token_type="bearer",
        user={
            "id": user.id,
            "email": user.email,
            "full_name": user.full_name,
            "avatar_url": user.avatar_url
        }
    )

@router.get("/me", response_model=UserResponse)
async def get_me(current_user: User = Depends(get_current_user)):
    return current_user

@router.post("/logout")
async def logout(current_user: User = Depends(get_current_user)):
    return {"message": "Logged out successfully"}
