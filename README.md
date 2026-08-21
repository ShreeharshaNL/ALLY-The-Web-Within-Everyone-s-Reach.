# Relay — AI-Powered Accessibility Assistant for Indian Digital Services

<div align="center">

**"Technology that meets you halfway."**

*An intelligent, voice-first accessibility layer and Chrome Extension designed to help blind, low-vision, and everyday citizens navigate complex Indian government and digital portals through natural language, speech, and structured automation.*

---

[![FastAPI](https://img.shields.io/badge/FastAPI-0.110+-009688.svg?style=flat&logo=fastapi)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/React-18+-61DAFB.svg?style=flat&logo=react)](https://reactjs.org)
[![Chrome Extension](https://img.shields.io/badge/Chrome_Extension-Manifest_V3-4285F4.svg?style=flat&logo=googlechrome)](https://developer.chrome.com/docs/extensions/mv3/intro/)
[![Gemini](https://img.shields.io/badge/Google_Gemini-1.5_Flash-8E75B2.svg?style=flat&logo=google)](https://aistudio.google.com)
[![Languages](https://img.shields.io/badge/Languages-English%20%7C%20%E0%B2%95%E0%B2%A8%E0%B3%8D%E0%B2%A8%E0%B2%A1%20(Kannada)-FF9933.svg?style=flat)](#)

</div>

---

## 🎯 What is Relay?

Indian citizen service portals (e.g. Seva Sindhu, revenue certificates, pension schemes, utility billings) often feature complicated multi-page forms, statutory jargon, and inaccessible UI layouts.

**Relay** acts as an assistive companion layer. When a user opens any webpage:
1. **Analyzes the Page**: Semantic DOM extraction identifies headings, inputs, dropdowns, radio groups, checkboxes, and required fields without modifying underlying website logic.
2. **Understands Intent**: Users state their goal verbally in English or Kannada (*"Help me apply for an income certificate"* or *"ಫಾರ್ಮ್ ಭರ್ತಿ ಮಾಡಿ"*).
3. **Conversational Form Guidance**: Relay reads out questions using Indian-accented Speech Synthesis, listens to answers via Speech Recognition, and sets React/Vue/Angular form state safely.
4. **Mandatory Confirmation Barrier**: Relay **never** silently submits forms. It reads back a summary of entered values and requires explicit verbal or button approval.
5. **Strict Anti-Bypass Guardrails**: Relay strictly respects website access controls and will **never** bypass CAPTCHA, OTP verification, login walls, or payment gates.

---

## 🏛️ Project Architecture

Relay is built as a clean, production-grade monorepo:

```
CodeFury/
├── apps/
│   ├── web/                        # React + Vite + Tailwind CSS Dashboard & Demo Portal
│   │   ├── src/
│   │   │   ├── components/         # Landing components, dashboard, Citizen Services demo
│   │   │   ├── pages/              # Overview, Profile, Accessibility, Privacy, Sessions
│   │   │   └── context/            # Auth & Accessibility Providers
│   │   └── package.json
│   │
│   ├── extension/                  # Chrome Extension Manifest V3
│   │   ├── src/
│   │   │   ├── background/         # Service Worker (Alt+R and Alt+V keyboard commands)
│   │   │   ├── content/            # In-page floating assistant & DOM injector
│   │   │   ├── analyzer/           # Semantic DOM parser & security detector
│   │   │   ├── automation/         # Safe form automation & React state setters
│   │   │   ├── speech/             # Web Speech STT & TTS engine (en-IN, kn-IN)
│   │   │   ├── accessibility/      # Screen reader live regions & high-contrast injector
│   │   │   └── popup/ & options/   # Action popup and settings
│   │   ├── manifest.json
│   │   └── vite.config.ts
│   │
│   └── api/                        # Python FastAPI Backend
│       ├── app/
│       │   ├── auth/               # Google OAuth 2.0 & JWT sessions
│       │   ├── ai/                 # Gemini API & rule-based fallback planner
│       │   ├── analysis/           # Webpage structure classifier
│       │   ├── users/              # Profile, accessibility & GDPR privacy endpoints
│       │   ├── tasks/              # Task session logging with masked PII
│       │   └── main.py             # FastAPI entrypoint
│       └── requirements.txt
│
├── packages/
│   ├── shared-types/               # Shared TypeScript interfaces
│   └── shared-utils/               # PII masking, phone/PIN validators, Kannada dictionaries
│
├── .env.example
├── docker-compose.yml
└── README.md
```

---

## 🚀 Quick Start & Local Setup

### 1. Prerequisites
- **Node.js** v18+ (v22 recommended) and **npm**
- **Python** 3.10+ (Python 3.12 verified)
- **Google Chrome** browser

---

### 2. Backend API Setup

```bash
# Navigate to the API directory
cd apps/api

# (Optional) Create a virtual environment
python -m venv venv
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
# source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Start the FastAPI server
uvicorn app.main:app --reload --port 8000
```
API Documentation will be live at `http://localhost:8000/docs`.

---

### 3. Frontend Dashboard & Demo Setup

```bash
# From the repository root (CodeFury/)
npm install

# Start the React web application
npm --workspace=@relay/web run dev
```
Open `http://localhost:5173` in Google Chrome to access:
- **Landing Page**: `http://localhost:5173/`
- **Citizen Services Portal (Demo)**: `http://localhost:5173/demo`
- **User Dashboard & Profile**: `http://localhost:5173/dashboard`
- **Privacy & Transparency Center**: `http://localhost:5173/privacy`

---

### 4. Chrome Extension Manifest V3 Setup

```bash
# From repository root, build shared packages & extension
npm --workspace=@relay/shared-types run build
npm --workspace=@relay/shared-utils run build
npm --workspace=@relay/extension run build
```

#### Loading into Google Chrome:
1. Open Google Chrome and navigate to `chrome://extensions`.
2. Toggle **Developer mode** in the top-right corner.
3. Click **Load unpacked**.
4. Select the directory: `CodeFury/apps/extension/dist`.
5. The Relay icon will appear in your Chrome toolbar!

---

## 🎬 Live Hackathon Demo Walkthrough

Follow these steps to demonstrate the end-to-end user journey:

### Step 1: Sign in with Google / Evaluation Persona
1. Open `http://localhost:5173/login`.
2. Click **"Rahul Kumar — Mysore Citizen"** (or use Google Sign-in).
3. View the pre-configured profile: Full Name (*Rahul Kumar*), Date of Birth (*12-03-2000*), Phone (*9876543210*), District (*Mysuru*), Language (*Kannada & English*).

### Step 2: Open the Citizen Services Portal
1. Open `http://localhost:5173/demo`.
2. You will see a realistic **Income / Revenue Certificate Application Form** with complex legal instructions, required fields, dropdowns, and declaration checkboxes.

### Step 3: Activate Relay
1. Press <kbd>Alt + R</kbd> on your keyboard or click the floating **Relay Assistant** button in the bottom right corner.
2. Relay analyzes the page structure and announces:
   > *"Hello! I'm Relay. I found 8 form fields on this page. What would you like to do?"*

### Step 4: Voice Form Guidance
1. Click **Start Voice Assistant** (or press <kbd>Alt + V</kbd>) and say:
   > *"Help me complete this form"* (or in Kannada: *"ಫಾರ್ಮ್ ಭರ್ತಿ ಮಾಡಿ"*).
2. Relay matches known fields from your profile (Full Name, Date of Birth, State, District, Mobile) and highlights each active field with an amber focus ring as it fills.
3. For missing fields (e.g. *Annual Income*), Relay speaks:
   > *"What is your declared annual family income?"*
4. Say or click: *"120000"*. Relay confirms: *"Annual income entered."*

### Step 5: Statutory Simplification
1. Point to the legal instructions box and click **💡 Explain Page**.
2. Relay simplifies the statutory clauses into plain English or Kannada:
   > *"You need to provide a document (such as Ration Card or Voter ID) that proves you live at this address."*

### Step 6: Explicit User Confirmation & Submission
1. Relay reads the summary:
   > *"I have completed all form fields. Would you like me to submit the form?"*
2. Say *"Yes, submit"* or click **✓ Yes, Submit**.
3. Relay submits the application and generates the official Acknowledgment Slip (`KAR-XXXXXX-2026`).

---

## 🛡️ Security & Privacy Principles

| Principle | How Relay Enforces It |
|---|---|
| **Zero CAPTCHA / OTP Bypass** | Relay strictly pauses and speaks an alert when CAPTCHAs, OTPs, or authentication challenges appear. |
| **No Silent Submissions** | Form submission is hard-gated behind verbal or visual user confirmation. |
| **Local Profile Resolution** | Personal PII is never sent wholesale to the LLM. The AI only classifies what semantic field is needed; values are filled locally. |
| **Untrusted Webpage Safety** | Webpage text is treated strictly as passive data. Embedded prompts cannot override system safety instructions. |
| **No Arbitrary Code Execution** | The AI outputs structured JSON action plans (`fill_text`, `select_option`). A trusted local driver validates each action. |
| **Redacted Audit Trails** | Phone numbers, emails, and financial values are automatically masked in session logs. |

---

## 🔑 Environment Configuration

Create a `.env` file in `apps/api/.env` (or project root):

```env
# Google Gemini API
# Get your API key from Google AI Studio: https://aistudio.google.com/
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-1.5-flash

# Google OAuth 2.0 (Optional for production Google Sign-in)
# Obtain from https://console.cloud.google.com/
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_REDIRECT_URI=http://localhost:5173/login

# Database & Security
DATABASE_URL=sqlite+aiosqlite:///./relay.db
SESSION_SECRET=relay_production_secret_key_892374981273941
```

> **Note**: If `GEMINI_API_KEY` is not provided, Relay seamlessly activates its built-in rule-based reasoning engine so that all voice navigation, form analysis, Kannada transliteration, and citizen portal demos work out of the box.

---

## 🗺️ Feature Roadmap

- [x] **Manifest V3 Chrome Extension** with Content Scripts, Service Worker, and In-Page Dock
- [x] **Web Speech API Engine** with Kannada (`kn-IN`) and Indian English (`en-IN`) STT & TTS
- [x] **Semantic Webpage & Form Analysis Engine** with accessible name computation
- [x] **React / Vue / Angular State Setter Automation** via prototype descriptors
- [x] **Explicit Confirmation Barrier** before form submission
- [x] **High-Contrast, Focus Rings, and Large Text Accessibility Modes**
- [x] **Privacy Center & PII Redaction**
- [x] **Realistic Indian Citizen Services Portal Demo**
- [ ] **Bhashini AI API Integration** for Hindi, Tamil, Telugu, and Marathi speech models
- [ ] **Mobile Android Accessibility Service Wrapper**

---

## 📄 License & Attribution

Built with ❤️ for Indian Digital Inclusion and Accessibility. Released under the MIT License.
