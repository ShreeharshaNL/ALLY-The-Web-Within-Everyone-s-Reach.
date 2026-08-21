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
            full_name=full_name or email.split("@")[0].replace(".", " ").title(),
            avatar_url=avatar_url or f"https://api.dicebear.com/7.x/avataaars/svg?seed={email}",
            google_id=google_id
        )
        db.add(user)
        await db.flush()
        
        # Initialize default user profile
        profile = Profile(
            user_id=user.id,
            full_name=user.full_name,
            email=user.email,
            dob=None,
            gender=None,
            phone_number=None,
            address=None,
            city=None,
            district=None,
            state="Karnataka",
            pin_code=None,
            preferred_language="en-IN"
        )
        db.add(profile)
        
        # Initialize accessibility preferences
        accessibility = AccessibilityPreference(
            user_id=user.id,
            high_contrast=False,
            large_text=False,
            voice_speed=0.92,
            voice_pitch=1.0,
            preferred_speech_lang="en-IN",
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
        # Update user details if updated from Google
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
    Authenticate using Google OAuth 2.0 ID Token.
    Verifies token with Google's public tokeninfo endpoint.
    """
    email = auth_data.email
    name = auth_data.name
    avatar_url = auth_data.avatar_url
    google_id = None
    
    # 1. Verify Google ID token if provided
    if auth_data.credential:
        if settings.ENVIRONMENT == "development" and auth_data.credential == "mock_google_credential":
            email = email or "mock.google.user@gmail.com"
            name = name or "Google Dev User"
            avatar_url = avatar_url or "https://api.dicebear.com/7.x/avataaars/svg?seed=google_dev"
            google_id = "mock_google_id_12345"
        else:
            try:
                async with httpx.AsyncClient(timeout=10.0) as client:
                    resp = await client.get(
                        f"https://oauth2.googleapis.com/tokeninfo?id_token={auth_data.credential}"
                    )
                    if resp.status_code == 200:
                        token_info = resp.json()
                        email = token_info.get("email")
                        name = token_info.get("name")
                        avatar_url = token_info.get("picture")
                        google_id = token_info.get("sub")
                        
                        # Verify audience if client id is configured
                        if settings.GOOGLE_CLIENT_ID:
                            aud = token_info.get("aud")
                            if aud != settings.GOOGLE_CLIENT_ID:
                                raise HTTPException(
                                    status_code=status.HTTP_401_UNAUTHORIZED,
                                    detail="Google Client ID mismatch"
                                )
                    else:
                        raise HTTPException(
                            status_code=status.HTTP_401_UNAUTHORIZED,
                            detail="Invalid Google OAuth token"
                        )
            except HTTPException:
                raise
            except Exception as e:
                if not email:
                    raise HTTPException(
                        status_code=status.HTTP_400_BAD_REQUEST,
                        detail=f"Google OAuth verification error: {str(e)}"
                    )
    
    if not email:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email address is required for authentication"
        )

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
    Authenticate using mock login with email/name for local development.
    """
    email = auth_data.email
    name = auth_data.name
    avatar_url = auth_data.avatar_url
    
    if not email:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email address is required for mock login"
        )
        
    user = await get_or_create_user(db, email=email, full_name=name, avatar_url=avatar_url)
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
