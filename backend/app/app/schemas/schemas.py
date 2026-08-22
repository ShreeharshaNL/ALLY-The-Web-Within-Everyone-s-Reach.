from typing import List, Optional, Dict, Any, Union
from pydantic import BaseModel, Field
from datetime import datetime

# --- Auth Schemas ---
class UserRegisterRequest(BaseModel):
    email: str
    password: str
    full_name: Optional[str] = None

class UserLoginRequest(BaseModel):
    email: str
    password: str

class GoogleAuthRequest(BaseModel):
    credential: Optional[str] = None # Google ID token or credential
    email: Optional[str] = None
    name: Optional[str] = None
    avatar_url: Optional[str] = None

class GoogleOAuthCodeRequest(BaseModel):
    code: str
    redirect_uri: Optional[str] = None

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: Dict[str, Any]

class UserResponse(BaseModel):
    id: str
    email: str
    full_name: Optional[str] = None
    avatar_url: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

# --- Profile Schemas ---
class UserProfileBase(BaseModel):
    full_name: Optional[str] = None
    dob: Optional[str] = None
    gender: Optional[str] = None
    phone_number: Optional[str] = None
    email: Optional[str] = None
    address: Optional[str] = None
    city: Optional[str] = None
    district: Optional[str] = None
    state: Optional[str] = None
    pin_code: Optional[str] = None
    preferred_language: str = "en-IN"

class UserProfileUpdate(UserProfileBase):
    pass

class UserProfileResponse(UserProfileBase):
    id: str
    user_id: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

# --- Accessibility Preferences Schemas ---
class AccessibilityPreferencesBase(BaseModel):
    high_contrast: bool = False
    large_text: bool = False
    voice_speed: float = 1.0
    voice_pitch: float = 1.0
    preferred_speech_lang: str = "en-IN"
    auto_read_page_on_load: bool = False
    show_focus_ring: bool = True
    focus_ring_color: str = "#f59e0b"
    audio_feedback_enabled: bool = True
    keyboard_shortcuts_enabled: bool = True

class AccessibilityPreferencesUpdate(AccessibilityPreferencesBase):
    pass

class AccessibilityPreferencesResponse(AccessibilityPreferencesBase):
    id: str
    user_id: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

# --- Privacy Settings Schemas ---
class PrivacySettingsBase(BaseModel):
    allow_local_profile_cache: bool = True
    mask_sensitive_logs: bool = True
    collect_analytics: bool = False
    auto_delete_session_after_hours: int = 24

class PrivacySettingsUpdate(PrivacySettingsBase):
    pass

class PrivacySettingsResponse(PrivacySettingsBase):
    id: str
    user_id: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class ExtractDocumentFieldsRequest(BaseModel):
    image_base64: str
    id_type_hint: Optional[str] = "Aadhaar"

class SelectOptionSchema(BaseModel):
    value: str
    text: str
    selected: Optional[bool] = False

class ExtractDocumentFieldsResponse(BaseModel):
    fullName: str
    dob: str
    gender: str
    idNumber: str
    idType: str
    confidence: int

class AnalyzedElementSchema(BaseModel):
    id: str
    originalId: Optional[str] = None
    name: Optional[str] = None
    type: str # text, email, tel, date, select, checkbox, radio, button, submit, etc.
    tagName: str
    label: str
    placeholder: Optional[str] = None
    value: Optional[Union[str, bool]] = None
    required: bool = False
    disabled: Optional[bool] = False
    readOnly: Optional[bool] = False
    options: Optional[List[SelectOptionSchema]] = None
    groupName: Optional[str] = None
    xpath: Optional[str] = None
    cssSelector: Optional[str] = None
    ariaDescribedBy: Optional[str] = None
    nearbyText: Optional[str] = None
    validationError: Optional[str] = None
    isSecuritySensitive: Optional[bool] = False

class PageHeadingSchema(BaseModel):
    level: int
    text: str
    id: Optional[str] = None

class SecurityAlertSchema(BaseModel):
    type: str # captcha, otp, password, payment, auth_wall
    detected: bool
    message: str
    elementId: Optional[str] = None

class PageAnalysisRequest(BaseModel):
    url: str
    pageTitle: str
    headings: List[PageHeadingSchema] = []
    elements: List[AnalyzedElementSchema] = []
    rawTextExcerpt: Optional[str] = None

class PageAnalysisResponse(BaseModel):
    url: str
    pageTitle: str
    pagePurpose: str
    summary: str
    simplifiedSummary: str
    kannadaSummary: Optional[str] = None
    headings: List[PageHeadingSchema] = []
    elements: List[AnalyzedElementSchema] = []
    interactiveCount: int
    requiredFieldsCount: int
    securityAlerts: List[SecurityAlertSchema] = []
    instructions: List[str] = []
    timestamp: str

# --- AI & Task Planning Schemas ---
class TaskStepSchema(BaseModel):
    id: str
    stepNumber: int
    action: str # fill_text, select_option, toggle_checkbox, select_radio, focus_element, click_button, ask_user, confirm_submit, pause_for_security
    elementId: Optional[str] = None
    elementLabel: Optional[str] = None
    questionPrompt: Optional[str] = None
    kannadaPrompt: Optional[str] = None
    value: Optional[Union[str, bool]] = None
    valueSource: Optional[str] = None
    status: str = "pending" # pending, active, completed, skipped, failed
    requiresConfirmation: Optional[bool] = False
    validationError: Optional[str] = None

class TaskPlanSchema(BaseModel):
    taskId: str
    goal: str
    goalKannada: Optional[str] = None
    totalSteps: int
    currentStepIndex: int = 0
    steps: List[TaskStepSchema]
    status: str = "planning" # planning, in_progress, awaiting_confirmation, completed, paused, cancelled
    requiresExplicitSubmit: bool = True
    createdAt: str

class UnderstandIntentRequest(BaseModel):
    transcript: str
    language: str = "en-IN"
    currentUrl: Optional[str] = None
    pageContext: Optional[Dict[str, Any]] = None

class UnderstandIntentResponse(BaseModel):
    intent: str
    targetAction: str
    confidence: float
    parameters: Dict[str, Any] = {}
    speechResponse: str
    speechResponseKannada: Optional[str] = None

class CreateTaskPlanRequest(BaseModel):
    goal: str
    url: str
    elements: List[AnalyzedElementSchema]
    profileData: Optional[Dict[str, Any]] = None
    language: str = "en-IN"

class CreateTaskPlanResponse(BaseModel):
    taskPlan: TaskPlanSchema
    speechAnnouncement: str
    speechAnnouncementKannada: Optional[str] = None

class ExplainContentRequest(BaseModel):
    content: str
    context: Optional[str] = None
    language: str = "en-IN" # en-IN, kn-IN, hi-IN

class ExplainContentResponse(BaseModel):
    original: str
    simplified: str
    explanationKannada: Optional[str] = None
    keyTakeaways: List[str]

class ExtractFieldsRequest(BaseModel):
    userUtterance: str
    targetFieldType: str
    targetFieldLabel: str
    options: Optional[List[str]] = None
    language: str = "en-IN"

class ExtractFieldsResponse(BaseModel):
    extractedValue: Optional[Union[str, bool]] = None
    confidence: float
    formattedSpeechConfirmation: str
    formattedSpeechConfirmationKannada: Optional[str] = None

# --- Session Logging Schemas ---
class TaskSessionLogResponse(BaseModel):
    id: str
    url: str
    page_title: Optional[str] = None
    goal: str
    goal_kannada: Optional[str] = None
    total_steps: int
    steps_completed: int
    status: str
    summary: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True

# --- OCR & Voice Form Automation Schemas ---
class ExtractDocumentFieldsRequest(BaseModel):
    image_base64: str
    id_type_hint: Optional[str] = "Aadhaar"

class ExtractDocumentFieldsResponse(BaseModel):
    fullName: str
    dob: str
    gender: str
    idNumber: str
    idType: str
    confidence: int

class VoiceFormFillFieldItem(BaseModel):
    id: str
    label: str
    type: Optional[str] = "text"
    options: Optional[List[str]] = None
    required: Optional[bool] = False
    currentValue: Optional[Any] = None

class VoiceFormFillRequest(BaseModel):
    transcript: str
    language: Optional[str] = "en-IN"
    fields: List[VoiceFormFillFieldItem] = []

class FormFillAction(BaseModel):
    type: str = "FILL"
    targetId: str
    value: Any

class VoiceFormFillResponse(BaseModel):
    actions: List[FormFillAction] = []
    spokenResponse: str
    spokenResponseKannada: Optional[str] = None
