# ALLY — The Web, Within Everyone's Reach

<div align="center">

**"The Web, Within Everyone's Reach."**

*An intelligent, voice-first accessibility layer and Manifest V3 Chrome Extension designed to help blind, low-vision, and everyday citizens navigate complex Indian government and digital portals through natural language, speech, and structured automation.*

---

[![FastAPI](https://img.shields.io/badge/FastAPI-0.110+-009688.svg?style=flat&logo=fastapi)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/React-18+-61DAFB.svg?style=flat&logo=react)](https://reactjs.org)
[![Chrome Extension](https://img.shields.io/badge/Chrome_Extension-Manifest_V3-4285F4.svg?style=flat&logo=googlechrome)](https://developer.chrome.com/docs/extensions/mv3/intro/)
[![Gemini](https://img.shields.io/badge/Google_Gemini-1.5_Flash-8E75B2.svg?style=flat&logo=google)](https://aistudio.google.com)
[![Languages](https://img.shields.io/badge/Languages-English%20%7C%20%E0%B2%95%E0%B2%A8%E0%B3%8D%E0%B2%A8%E0%B2%A1%20(Kannada)-FF9933.svg?style=flat)](#)

</div>

---

## 🎯 What is ALLY?

Indian citizen service portals (e.g. Seva Sindhu, revenue certificates, pension schemes, utility billings) often feature complicated multi-page forms, statutory jargon, and inaccessible UI layouts.

**ALLY** acts as an assistive companion layer. When a user opens any webpage:
1. **Analyzes the Page**: Semantic DOM extraction identifies headings, inputs, dropdowns, radio groups, checkboxes, and required fields without modifying underlying website logic.
2. **Understands Intent & Corrections**: Users speak naturally in English or Kannada (*"Help me apply for an income certificate"* or *"ಫಾರ್ಮ್ ಭರ್ತಿ ಮಾಡಿ"*). If a user makes a mistake or says *"Wrong input"* or *"Go back to Date of Birth"*, ALLY jumps back, clears the error, and prompts for the correction.
3. **Conversational Form Guidance**: ALLY reads out questions using Indian-accented Speech Synthesis, listens to answers via continuous Speech Recognition with a 1.4s natural silence window, and sets form states safely.
4. **Mandatory Confirmation Barrier**: ALLY **never** silently submits forms. It reads back a summary of entered values and requires explicit verbal or button approval.
5. **Strict Anti-Bypass Guardrails**: ALLY strictly respects website access controls and will **never** bypass CAPTCHA, OTP verification, login walls, or payment gates.

---

## 🏛️ Project Architecture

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

# Install dependencies
pip install -r requirements.txt

# Start the FastAPI server
python -m uvicorn app.main:app --port 8000 --reload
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
- **Google OAuth Sign In**: `http://localhost:5173/login`
- **User Dashboard & Profile**: `http://localhost:5173/dashboard`
- **Privacy & Transparency Center**: `http://localhost:5173/privacy`

---

### 4. Chrome Extension Manifest V3 Setup

```bash
# Build extension bundle
npm --workspace=@relay/extension run build
```

#### Loading into Google Chrome:
1. Open Google Chrome and navigate to `chrome://extensions`.
2. Toggle **Developer mode** in the top-right corner.
3. Click **Load unpacked**.
4. Select the directory: `CodeFury/apps/extension/dist`.
5. The ALLY icon will appear in your Chrome toolbar!

---

## 🗣️ Conversational Voice Commands & Error Recovery

| Voice Order | Action Taken by ALLY |
|---|---|
| *"Fill this form"* / *"ಫಾರ್ಮ್ ಭರ್ತಿ ಮಾಡಿ"* | Analyzes page, maps profile fields, and begins conversational guidance. |
| *"Wrong input"* / *"ತಪ್ಪಾಗಿದೆ"* | Clears the current input box, re-highlights it, and asks you to speak the value again. |
| *"Go back to Date of Birth"* | Jumps back to DOB field, scrolls it into view, clears previous value, and listens for the new date. |
| *"Change my name"* | Jumps back to Full Name field and prompts for your updated name. |
| *"Go back to mobile number"* | Jumps back to Mobile number field. |
| *"Previous field"* / *"ಹಿಂದೆ ಹೋಗಿ"* | Moves one step backwards in the form. |
| *"Explain this page"* / *"ವಿವರಿಸಿ"* | Simplifies bureaucratic text on the active page into plain English or Kannada. |
| *"Switch to Kannada"* / *"ಇಂಗ್ಲಿಷ್‌ಗೆ ಬದಲಿಸಿ"* | Toggles speech and UI language immediately. |
| *"Yes, submit"* / *"ಹೌದು, ಸಲ್ಲಿಸಿ"* | Confirms final application submission. |

---

## 🛡️ Security & Privacy Principles

| Principle | How ALLY Enforces It |
|---|---|
| **Zero CAPTCHA / OTP Bypass** | ALLY strictly pauses and speaks an alert when CAPTCHAs, OTPs, or authentication challenges appear. |
| **No Silent Submissions** | Form submission is hard-gated behind verbal or visual user confirmation. |
| **Local Profile Resolution** | Personal PII is never sent wholesale to the LLM. The AI only classifies what semantic field is needed; values are filled locally. |
| **Untrusted Webpage Safety** | Webpage text is treated strictly as passive data. Embedded prompts cannot override system safety instructions. |
| **No Arbitrary Code Execution** | The AI outputs structured JSON action plans (`fill_text`, `select_option`). A trusted local driver validates each action. |
| **Redacted Audit Trails** | Phone numbers, emails, and financial values are automatically masked in session logs. |

---

## 📄 License & Attribution

Built with ❤️ for Indian Digital Inclusion and Accessibility. Released under the MIT License.
