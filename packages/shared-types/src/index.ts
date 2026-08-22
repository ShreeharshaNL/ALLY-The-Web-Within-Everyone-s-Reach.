/**
 * Relay Shared Types
 * Common data structures shared across Extension, Frontend Dashboard, and API
 */

export type ElementType =
  | 'text'
  | 'email'
  | 'tel'
  | 'number'
  | 'date'
  | 'textarea'
  | 'select'
  | 'checkbox'
  | 'radio'
  | 'button'
  | 'submit'
  | 'link'
  | 'heading'
  | 'paragraph'
  | 'unknown';

export interface SelectOption {
  value: string;
  text: string;
  selected?: boolean;
}

export interface AnalyzedElement {
  id: string;                      // Stable Relay internal ID (e.g., relay-el-1)
  originalId?: string;             // Native DOM ID if present
  name?: string;                   // Native DOM name attribute
  type: ElementType;               // Standardized element type
  tagName: string;                 // HTML tag name
  label: string;                   // Accessible label / computed accessible name
  placeholder?: string;            // Placeholder text
  value?: string | boolean;        // Current value
  required: boolean;               // Is this a required field?
  disabled?: boolean;              // Is this disabled?
  readOnly?: boolean;              // Is this read-only?
  options?: SelectOption[];        // Dropdown or radio options
  groupName?: string;              // For radio buttons / checkbox groups
  xpath?: string;                  // Precise DOM locator
  cssSelector?: string;            // CSS selector
  ariaDescribedBy?: string;        // ARIA description text
  nearbyText?: string;             // Surrounding contextual text/instructions
  validationError?: string;        // Any visible inline validation error
  isSecuritySensitive?: boolean;   // Captcha, OTP, password, or payment related
  currentValue?: string | boolean | null; // For screen-aware live state capture
  isEmpty?: boolean;               // Is this field currently empty?
  boundingRect?: {
    top: number;
    left: number;
    width: number;
    height: number;
  };
}

export interface FormStructure {
  id: string;
  name?: string;
  action?: string;
  fields: AnalyzedElement[];
  hasSubmitButton: boolean;
  submitButtonId?: string;
}

export interface PageHeading {
  level: number;
  text: string;
  id?: string;
}

export interface SecurityAlert {
  type: 'captcha' | 'otp' | 'password' | 'payment' | 'auth_wall' | 'unknown';
  detected: boolean;
  message: string;
  elementId?: string;
}

export interface PageAnalysisResult {
  url: string;
  pageTitle: string;
  pagePurpose: string;
  summary: string;
  simplifiedSummary: string;
  kannadaSummary?: string;
  headings: PageHeading[];
  elements: AnalyzedElement[];
  forms: FormStructure[];
  interactiveCount: number;
  requiredFieldsCount: number;
  securityAlerts: SecurityAlert[];
  instructions: string[];
  timestamp: string;
}

export type ActionType =
  | 'fill_text'
  | 'select_option'
  | 'toggle_checkbox'
  | 'select_radio'
  | 'focus_element'
  | 'click_button'
  | 'scroll_to'
  | 'ask_user'
  | 'confirm_submit'
  | 'pause_for_security';

export interface TaskStep {
  id: string;
  stepNumber: number;
  action: ActionType;
  elementId?: string;
  elementLabel?: string;
  questionPrompt?: string;          // Spoken question in active language
  kannadaPrompt?: string;           // Spoken question in Kannada
  value?: string | boolean;         // Value to fill / select
  valueSource?: string;             // E.g., 'profile.full_name' or 'user_voice'
  status: 'pending' | 'active' | 'completed' | 'skipped' | 'failed';
  requiresConfirmation?: boolean;
  validationError?: string;
}

export interface TaskPlan {
  taskId: string;
  goal: string;
  goalKannada?: string;
  totalSteps: number;
  currentStepIndex: number;
  steps: TaskStep[];
  status: 'planning' | 'in_progress' | 'awaiting_confirmation' | 'completed' | 'paused' | 'cancelled';
  requiresExplicitSubmit: boolean;
  createdAt: string;
}

export interface UserProfile {
  id?: string;
  fullName: string;
  dob?: string;
  gender?: 'male' | 'female' | 'other' | 'prefer_not_to_say';
  phoneNumber?: string;
  email?: string;
  address?: string;
  city?: string;
  district?: string;
  state?: string;
  pinCode?: string;
  preferredLanguage: 'en-IN' | 'kn-IN' | 'hi-IN';
  updatedAt?: string;
}

export interface AccessibilityPreferences {
  highContrast: boolean;
  largeText: boolean;
  voiceSpeed: number;              // 0.5 to 2.0 (default: 1.0)
  voicePitch: number;              // 0.5 to 1.5 (default: 1.0)
  preferredSpeechLang: 'en-IN' | 'kn-IN' | 'hi-IN';
  autoReadPageOnLoad: boolean;
  showFocusRing: boolean;
  focusRingColor: string;          // Hex color (default: #f59e0b - Amber)
  audioFeedbackEnabled: boolean;
  keyboardShortcutsEnabled: boolean;
}

export interface PrivacySettings {
  allowLocalProfileCache: boolean;
  maskSensitiveLogs: boolean;
  collectAnalytics: boolean;
  autoDeleteSessionAfterHours: number;
}

export interface TaskSessionLog {
  id: string;
  url: string;
  pageTitle: string;
  goal: string;
  stepsExecuted: number;
  totalFieldsFilled: number;
  status: 'completed' | 'cancelled' | 'paused';
  createdAt: string;
  summary: string;
}

export interface VoiceCommandIntent {
  intent:
    | 'read_page'
    | 'read_headings'
    | 'read_fields'
    | 'fill_form'
    | 'next_field'
    | 'previous_field'
    | 'explain_page'
    | 'simplify_text'
    | 'switch_language'
    | 'confirm_action'
    | 'cancel_action'
    | 'submit_form'
    | 'pause'
    | 'resume'
    | 'help'
    | 'field_answer'
    | 'unknown';
  rawTranscript: string;
  language: string;
  parameters?: Record<string, any>;
  confidence: number;
}

export interface SpeechFeedback {
  text: string;
  kannadaText?: string;
  language: 'en-IN' | 'kn-IN' | 'hi-IN';
  rate?: number;
  priority?: 'high' | 'normal' | 'low';
}
