"""
ALLY Authentication Routes
──────────────────────────
Local JWT auth — no external OAuth dependency.

Endpoints
  POST /auth/register   → creates user, issues JWT
  POST /auth/login      → verifies password, issues JWT
  GET  /auth/me         → returns current user
  POST /auth/logout     → client-side token invalidation

All Google OAuth routes are preserved as stubs so existing frontend
code that references them doesn't break during the transition.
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
from app.schemas.schemas import (
    GoogleAuthRequest,
    GoogleOAuthCodeRequest,
    TokenResponse,
    UserResponse,
    UserRegisterRequest,
    UserLoginRequest,
)
from app.auth.security import (
    create_access_token,
    get_current_user,
    verify_password,
    get_password_hash,
)

router = APIRouter(prefix="/auth", tags=["Authentication"])


# ─────────────────────────────────────────────────────────────────────────────
# Helpers
# ─────────────────────────────────────────────────────────────────────────────

def _build_token_response(user: User) -> TokenResponse:
    """Centralised helper so all endpoints emit identical shapes."""
    jwt_token = create_access_token({"sub": user.id, "email": user.email})
    return TokenResponse(
        access_token=jwt_token,
        token_type="bearer",
        user={
            "id": user.id,
            "email": user.email,
            "full_name": user.full_name,
            "avatar_url": user.avatar_url,
        },
    )


async def _create_defaults(db: AsyncSession, user: User) -> None:
    """Attach default Profile / Accessibility / Privacy rows to a new user."""
    profile = Profile(
        user_id=user.id,
        full_name=user.full_name,
        email=user.email,
        state="Karnataka",
        preferred_language="en-IN",
    )
    db.add(profile)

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
        keyboard_shortcuts_enabled=True,
    )
    db.add(accessibility)

    privacy = PrivacyPreference(
        user_id=user.id,
        allow_local_profile_cache=True,
        mask_sensitive_logs=True,
        collect_analytics=False,
        auto_delete_session_after_hours=24,
    )
    db.add(privacy)


# ─────────────────────────────────────────────────────────────────────────────
# Core Auth Endpoints
# ─────────────────────────────────────────────────────────────────────────────

@router.post("/register", response_model=TokenResponse)
async def register(payload: UserRegisterRequest, db: AsyncSession = Depends(get_db)):
    """
    Register a new user with email + password.
    Returns a JWT bearer token immediately — no email verification required.
    """
    result = await db.execute(select(User).where(User.email == payload.email))
    if result.scalars().first():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="An account with this email already exists.",
        )

    user = User(
        email=payload.email,
        full_name=(
            payload.full_name
            or payload.email.split("@")[0].replace(".", " ").title()
        ),
        avatar_url=f"https://api.dicebear.com/7.x/avataaars/svg?seed={payload.email}",
        hashed_password=get_password_hash(payload.password),
    )
    db.add(user)
    await db.flush()
    await _create_defaults(db, user)
    await db.commit()
    await db.refresh(user)

    return _build_token_response(user)


@router.post("/login", response_model=TokenResponse)
async def login(payload: UserLoginRequest, db: AsyncSession = Depends(get_db)):
    """
    Authenticate with email + password.
    Returns 401 for both "user not found" and "wrong password" to prevent
    user-enumeration attacks.
    """
    result = await db.execute(select(User).where(User.email == payload.email))
    user = result.scalars().first()

    if not user or not user.hashed_password or not verify_password(
        payload.password, user.hashed_password
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password.",
        )

    return _build_token_response(user)


@router.get("/me", response_model=UserResponse)
async def get_me(current_user: User = Depends(get_current_user)):
    """Returns the authenticated user's profile."""
    return current_user


@router.post("/logout")
async def logout(current_user: User = Depends(get_current_user)):
    """
    Stateless JWT logout — the token is valid until expiry.
    The client must delete it from localStorage on receipt of this 200.
    """
    return {"message": "Logged out successfully."}


# ─────────────────────────────────────────────────────────────────────────────
# Google OAuth — stubs kept so the frontend doesn't 404 during transition.
# These return 501 NOT IMPLEMENTED with a clear message instead of 500.
# ─────────────────────────────────────────────────────────────────────────────

@router.get("/google/url")
async def get_google_oauth_url(redirect_uri: str = None):
    """Google OAuth URL generator — returns 501 (local auth only mode)."""
    if settings.GOOGLE_CLIENT_ID:
        # If credentials are configured, build the real URL
        r_uri = redirect_uri or settings.GOOGLE_REDIRECT_URI
        params = {
            "client_id": settings.GOOGLE_CLIENT_ID,
            "redirect_uri": r_uri,
            "response_type": "code",
            "scope": "openid email profile",
            "access_type": "online",
            "prompt": "select_account",
        }
        url = f"https://accounts.google.com/o/oauth2/v2/auth?{urllib.parse.urlencode(params)}"
        return {"url": url, "redirect_uri": r_uri}

    raise HTTPException(
        status_code=status.HTTP_501_NOT_IMPLEMENTED,
        detail=(
            "Google OAuth is not configured on this server. "
            "Please use email/password registration instead."
        ),
    )


@router.post("/google/callback", response_model=TokenResponse)
async def google_oauth_callback(
    payload: GoogleOAuthCodeRequest, db: AsyncSession = Depends(get_db)
):
    """Exchange Google auth code for a JWT. Only works when Google credentials are set."""
    if not settings.GOOGLE_CLIENT_ID or not settings.GOOGLE_CLIENT_SECRET:
        raise HTTPException(
            status_code=status.HTTP_501_NOT_IMPLEMENTED,
            detail="Google OAuth credentials are not configured on this server.",
        )

    r_uri = payload.redirect_uri or settings.GOOGLE_REDIRECT_URI
    async with httpx.AsyncClient(timeout=15.0) as client:
        token_resp = await client.post(
            "https://oauth2.googleapis.com/token",
            data={
                "code": payload.code,
                "client_id": settings.GOOGLE_CLIENT_ID,
                "client_secret": settings.GOOGLE_CLIENT_SECRET,
                "redirect_uri": r_uri,
                "grant_type": "authorization_code",
            },
        )
        if token_resp.status_code != 200:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail=f"Google token exchange failed: {token_resp.text}",
            )

        access_token = token_resp.json().get("access_token")
        userinfo_resp = await client.get(
            "https://www.googleapis.com/oauth2/v2/userinfo",
            headers={"Authorization": f"Bearer {access_token}"},
        )
        if userinfo_resp.status_code != 200:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Failed to fetch user info from Google.",
            )

        info = userinfo_resp.json()

    user = await _get_or_create_oauth_user(
        db,
        email=info.get("email"),
        full_name=info.get("name"),
        avatar_url=info.get("picture"),
        google_id=info.get("id"),
    )
    return _build_token_response(user)


@router.post("/google", response_model=TokenResponse)
async def google_auth_token(
    auth_data: GoogleAuthRequest, db: AsyncSession = Depends(get_db)
):
    """Authenticate via Google One-Tap credential token."""
    email = auth_data.email
    name = auth_data.name
    avatar_url = auth_data.avatar_url
    google_id = None

    if auth_data.credential:
        async with httpx.AsyncClient(timeout=10.0) as client:
            resp = await client.get(
                f"https://oauth2.googleapis.com/tokeninfo?id_token={auth_data.credential}"
            )
            if resp.status_code != 200:
                raise HTTPException(
                    status_code=status.HTTP_401_UNAUTHORIZED,
                    detail="Invalid Google ID token",
                )
            info = resp.json()
            email = info.get("email")
            name = info.get("name")
            avatar_url = info.get("picture")
            google_id = info.get("sub")

    if not email:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email address is required for authentication.",
        )

    user = await _get_or_create_oauth_user(
        db, email=email, full_name=name, avatar_url=avatar_url, google_id=google_id
    )
    return _build_token_response(user)


# ─────────────────────────────────────────────────────────────────────────────
# Internal: upsert OAuth user
# ─────────────────────────────────────────────────────────────────────────────

async def _get_or_create_oauth_user(
    db: AsyncSession,
    email: str,
    full_name: str = None,
    avatar_url: str = None,
    google_id: str = None,
) -> User:
    result = await db.execute(select(User).where(User.email == email))
    user = result.scalars().first()

    if not user:
        user = User(
            email=email,
            full_name=full_name or email.split("@")[0].replace(".", " ").title(),
            avatar_url=avatar_url or f"https://api.dicebear.com/7.x/avataaars/svg?seed={email}",
            google_id=google_id,
        )
        db.add(user)
        await db.flush()
        await _create_defaults(db, user)
        await db.commit()
        await db.refresh(user)
    else:
        changed = False
        if full_name and user.full_name != full_name:
            user.full_name = full_name
            changed = True
        if avatar_url and user.avatar_url != avatar_url:
            user.avatar_url = avatar_url
            changed = True
        if google_id and not getattr(user, "google_id", None):
            user.google_id = google_id
            changed = True
        if changed:
            await db.commit()
            await db.refresh(user)

    return user
