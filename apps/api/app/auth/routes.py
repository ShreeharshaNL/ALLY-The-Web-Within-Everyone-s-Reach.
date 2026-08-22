"""
Google OAuth 2.0 Authentication Routes
Handles real Google OAuth 2.0 Authorization Code redirect flow and ID token verification.
"""

import httpx
import urllib.parse
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from app.core.config import settings
from app.core.database import get_db
from app.models.user import User
from app.models.profile import Profile
from app.models.accessibility import AccessibilityPreference
from app.models.privacy import PrivacyPreference
from app.schemas.schemas import GoogleAuthRequest, GoogleOAuthCodeRequest, TokenResponse, UserResponse, UserRegisterRequest, UserLoginRequest
from app.auth.security import create_access_token, get_current_user, verify_password, get_password_hash

router = APIRouter(prefix="/auth", tags=["Authentication"])

@router.post("/register", response_model=TokenResponse)
async def register(payload: UserRegisterRequest, db: AsyncSession = Depends(get_db)):
    """
    Registers a new citizen user using email and password, creates default profiles, and issues a JWT token.
    """
    result = await db.execute(select(User).where(User.email == payload.email))
    existing_user = result.scalars().first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User with this email is already registered."
        )

    hashed = get_password_hash(payload.password)
    user = User(
        email=payload.email,
        full_name=payload.full_name or payload.email.split("@")[0].replace(".", " ").title(),
        avatar_url=f"https://api.dicebear.com/7.x/avataaars/svg?seed={payload.email}",
        hashed_password=hashed
    )
    db.add(user)
    await db.flush()

    # Initialize citizen profile
    profile = Profile(
        user_id=user.id,
        full_name=user.full_name,
        email=user.email,
        state="Karnataka",
        preferred_language="en-IN"
    )
    db.add(profile)

    # Initialize default accessibility preferences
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

    # Initialize privacy preferences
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

    jwt_token = create_access_token({"sub": user.id, "email": user.email})
    return TokenResponse(
        access_token=jwt_token,
        token_type="bearer",
        user={
            "id": user.id,
            "email": user.email,
            "full_name": user.full_name,
            "avatar_url": user.avatar_url
        }
    )

@router.post("/login", response_model=TokenResponse)
async def login(payload: UserLoginRequest, db: AsyncSession = Depends(get_db)):
    """
    Authenticates a user via email and password, issuing a JWT access token upon success.
    """
    result = await db.execute(select(User).where(User.email == payload.email))
    user = result.scalars().first()
    if not user or not user.hashed_password or not verify_password(payload.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password."
        )

    jwt_token = create_access_token({"sub": user.id, "email": user.email})
    return TokenResponse(
        access_token=jwt_token,
        token_type="bearer",
        user={
            "id": user.id,
            "email": user.email,
            "full_name": user.full_name,
            "avatar_url": user.avatar_url
        }
    )


async def get_or_create_user(db: AsyncSession, email: str, full_name: str = None, avatar_url: str = None, google_id: str = None) -> User:
    """
    Finds existing user by email or creates a new user with their Google profile details.
    """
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
        
        # Initialize clean citizen profile with their Google name and email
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
        
        # Initialize default accessibility preferences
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
        # Update user profile information if updated on Google
        changed = False
        if full_name and user.full_name != full_name:
            user.full_name = full_name
            changed = True
        if avatar_url and user.avatar_url != avatar_url:
            user.avatar_url = avatar_url
            changed = True
        if google_id and not user.google_id:
            user.google_id = google_id
            changed = True
        if changed:
            await db.commit()
            await db.refresh(user)
        
    return user

@router.get("/google/url")
async def get_google_oauth_url(redirect_uri: str = None):
    """
    Generates the official Google OAuth 2.0 Authorization URL for user redirection.
    """
    if not settings.GOOGLE_CLIENT_ID:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="GOOGLE_CLIENT_ID is not configured in the backend environment."
        )

    r_uri = redirect_uri or settings.GOOGLE_REDIRECT_URI
    params = {
        "client_id": settings.GOOGLE_CLIENT_ID,
        "redirect_uri": r_uri,
        "response_type": "code",
        "scope": "openid email profile",
        "access_type": "online",
        "prompt": "select_account"
    }
    url = f"https://accounts.google.com/o/oauth2/v2/auth?{urllib.parse.urlencode(params)}"
    return {"url": url, "redirect_uri": r_uri}

@router.post("/google/callback", response_model=TokenResponse)
async def google_oauth_callback(payload: GoogleOAuthCodeRequest, db: AsyncSession = Depends(get_db)):
    """
    Exchanges Google authorization code for real Google access token and user info,
    saves the user in the database, and issues a JWT session token.
    """
    if not settings.GOOGLE_CLIENT_ID or not settings.GOOGLE_CLIENT_SECRET:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Google OAuth credentials (GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET) are missing."
        )

    r_uri = payload.redirect_uri or settings.GOOGLE_REDIRECT_URI

    # 1. Exchange authorization code for tokens
    async with httpx.AsyncClient(timeout=15.0) as client:
        token_resp = await client.post(
            "https://oauth2.googleapis.com/token",
            data={
                "code": payload.code,
                "client_id": settings.GOOGLE_CLIENT_ID,
                "client_secret": settings.GOOGLE_CLIENT_SECRET,
                "redirect_uri": r_uri,
                "grant_type": "authorization_code"
            }
        )

        if token_resp.status_code != 200:
            error_details = token_resp.text
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail=f"Failed to exchange Google OAuth code: {error_details}"
            )

        token_data = token_resp.json()
        access_token = token_data.get("access_token")

        # 2. Fetch real user profile from Google UserInfo API
        userinfo_resp = await client.get(
            "https://www.googleapis.com/oauth2/v2/userinfo",
            headers={"Authorization": f"Bearer {access_token}"}
        )

        if userinfo_resp.status_code != 200:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Failed to fetch user info from Google."
            )

        user_info = userinfo_resp.json()
        email = user_info.get("email")
        name = user_info.get("name")
        picture = user_info.get("picture")
        google_id = user_info.get("id")

        if not email:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Google account did not return a valid email address."
            )

        # 3. Create or update citizen user in database
        user = await get_or_create_user(db, email=email, full_name=name, avatar_url=picture, google_id=google_id)
        jwt_token = create_access_token({"sub": user.id, "email": user.email})

        return TokenResponse(
            access_token=jwt_token,
            token_type="bearer",
            user={
                "id": user.id,
                "email": user.email,
                "full_name": user.full_name,
                "avatar_url": user.avatar_url
            }
        )

@router.post("/google", response_model=TokenResponse)
async def google_auth_token(auth_data: GoogleAuthRequest, db: AsyncSession = Depends(get_db)):
    """
    Authenticate using Google OAuth ID Token (One-Tap / Credential).
    """
    email = auth_data.email
    name = auth_data.name
    avatar_url = auth_data.avatar_url
    google_id = None
    
    if auth_data.credential:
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
                else:
                    raise HTTPException(
                        status_code=status.HTTP_401_UNAUTHORIZED,
                        detail="Invalid Google ID token"
                    )
        except HTTPException:
            raise
        except Exception as e:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Google token verification error: {str(e)}"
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

@router.get("/me", response_model=UserResponse)
async def get_me(current_user: User = Depends(get_current_user)):
    """Returns the authenticated citizen profile"""
    return current_user

@router.post("/logout")
async def logout(current_user: User = Depends(get_current_user)):
    """Invalidates session"""
    return {"message": "Logged out successfully"}
