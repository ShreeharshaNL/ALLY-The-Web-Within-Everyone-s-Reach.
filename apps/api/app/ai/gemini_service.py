"""
ALLY AI Intelligence Service
Powered dynamically by Google Gemini with multi-model fallback,
high-speed multi-engine translation, and intelligent voice entity extraction.
Eliminates hardcoded limits and enables full webpage translation and voice form filling.
"""

import asyncio
import json
import re
import urllib.parse
from typing import Dict, Any, List, Optional
import httpx

from app.core.config import settings
from app.schemas.schemas import (
    AnalyzedElementSchema, TaskPlanSchema, TaskStepSchema,
    UnderstandIntentResponse, CreateTaskPlanResponse,
    ExplainContentResponse, ExtractFieldsResponse
)

# Global translation memory cache for sub-millisecond responses
_TRANSLATION_CACHE: Dict[str, str] = {
    "submit": "ಸಲ್ಲಿಸಿ",
    "submit application": "ಅರ್ಜಿಯನ್ನು ಸಲ್ಲಿಸಿ",
    "save draft": "ಕರಡು ಉಳಿಸಿ",
    "full name": "ಪೂರ್ಣ ಹೆಸರು",
    "name": "ಹೆಸರು",
    "email": "ಇಮೇಲ್",
    "email address": "ಇಮೇಲ್ ವಿಳಾಸ",
    "phone number": "ದೂರವಾಣಿ ಸಂಖ್ಯೆ",
    "mobile number": "ಮೊಬೈಲ್ ಸಂಖ್ಯೆ",
    "date of birth": "ಜನ್ಮ ದಿನಾಂಕ",
    "gender": "ಲಿಂಗ",
    "male": "ಪುರುಷ",
    "female": "ಮಹಿಳೆ",
    "other": "ಇತರೆ",
    "address": "ವಿಳಾಸ",
    "permanent address": "ಖಾಯಂ ವಿಳಾಸ",
    "residential address": "ವಾಸಸ್ಥಳದ ವಿಳಾಸ",
    "district": "ಜಿಲ್ಲೆ",
    "state": "ರಾಜ್ಯ",
    "pin code": "ಪಿನ್ ಕೋಡ್",
    "pincode": "ಪಿನ್ ಕೋಡ್",
    "income": "ಆದಾಯ",
    "annual family income": "ವಾರ್ಷಿಕ ಕುಟುಂಬ ಆದಾಯ",
    "college": "ಕಾಲೇಜು",
    "school": "ಶಾಲೆ",
    "university": "ವಿಶ್ವವಿದ್ಯಾಲಯ",
    "marks": "ಅಂಕಗಳು",
    "percentage": "ಶೇಕಡಾವಾರು",
    "aadhaar number": "ಆಧಾರ್ ಸಂಖ್ಯೆ",
    "father's name": "ತಂದೆಯ ಹೆಸರು",
    "mother's name": "ತಾಯಿಯ ಹೆಸರು",
    "guardian's name": "ಪೋಷಕರ ಹೆಸರು",
    "required": "ಅಗತ್ಯ",
    "mandatory": "ಕಡ್ಡಾಯ",
    "your answer": "ನಿಮ್ಮ ಉತ್ತರ",
    "next": "ಮುಂದೆ",
    "back": "ಹಿಂದೆ",
    "clear form": "ನಮೂನೆ ತೆರವುಗೊಳಿಸಿ"
}

# Reverse cache for English
for k, v in list(_TRANSLATION_CACHE.items()):
    _TRANSLATION_CACHE[f"kn_en:{v}"] = k


class AIService:
    """
    Dynamic AI reasoning service powered by Google Gemini with resilient fallbacks.
    """
    def __init__(self):
        self.api_key = settings.GEMINI_API_KEY
        self.model_name = settings.GEMINI_MODEL or "gemini-3.5-flash-lite"
        self.fallback_models = ["gemini-3.5-flash-lite", "gemini-2.5-flash", "gemini-1.5-flash", "gemini-pro"]
        self.client = None
        self.text_client = None
        
        if self.api_key:
            try:
                import google.generativeai as genai
                genai.configure(api_key=self.api_key)
                self.client = genai.GenerativeModel(
                    self.model_name,
                    generation_config={"response_mime_type": "application/json"}
                )
                self.text_client = genai.GenerativeModel(self.model_name)
            except Exception as e:
                print(f"[ALLY AI] Gemini Client initialization: {e}")

    def _generate_with_fallback(self, prompt: str, is_json: bool = True) -> Optional[str]:
        """Attempts generation with primary model and falls back through models if quota/error occurs."""
        if not self.api_key:
            return None
            
        import google.generativeai as genai
        models_to_try = [self.model_name] + [m for m in self.fallback_models if m != self.model_name]
        
        for model_id in models_to_try:
            try:
                cfg = {"response_mime_type": "application/json"} if is_json else None
                m = genai.GenerativeModel(model_id, generation_config=cfg) if cfg else genai.GenerativeModel(model_id)
                res = m.generate_content(prompt)
                if hasattr(res, "text") and res.text:
                    return res.text.strip()
                elif res.candidates and res.candidates[0].content.parts:
                    return res.candidates[0].content.parts[0].text.strip()
            except Exception as e:
                print(f"[ALLY AI] Model {model_id} error: {e}")
                continue
        return None

    async def understand_intent(
        self,
        transcript: str,
        language: str = "en-IN",
        page_context: Optional[Dict[str, Any]] = None,
        active_field: Optional[Dict[str, Any]] = None,
        conversation_history: Optional[List[Dict[str, str]]] = None
    ) -> UnderstandIntentResponse:
        """
        Dynamically analyzes user spoken utterance using Gemini with robust fallbacks.
        """
        prompt = f"""
        You are ALLY, an intelligent, empathetic AI Accessibility Assistant for Indian Digital Portals.
        The citizen spoke the following utterance: "{transcript}"
        Active Language: {language}
        Current Active Field: {json.dumps(active_field or {})}
        Page Context: {json.dumps(page_context or {})}
        Recent Conversation History: {json.dumps(conversation_history or [])}

        Analyze the citizen's utterance dynamically.
        Identify their intent:
        - "field_answer": Citizen is providing a value for the current or specified field.
        - "navigate_back": Citizen wants to change, edit, or go back to a previous field (extract "target_field_name").
        - "wrong_input": Citizen says their previous input was wrong and wants to redo/clear the current field.
        - "fill_form": Citizen wants to start filling the page/form.
        - "read_page": Citizen wants the page or sections read aloud.
        - "explain_page": Citizen is asking for an explanation, simplification, or meaning of a term.
        - "switch_language": Citizen wants to switch language to Kannada (kn-IN) or English (en-IN).
        - "stop_talking": Citizen asks to stop, be quiet, pause, or cancel (e.g. "stop", "quiet", "ಸಾಕು", "ನಿಲ್ಲಿಸಿ").
        - "submit_form": Citizen gives explicit confirmation to submit.
        - "general_query": Any other general question.

        Return ONLY valid JSON matching this schema:
        {{
          "intent": "<intent_name>",
          "targetAction": "<action_to_take>",
          "confidence": 0.95,
          "parameters": {{
             "extracted_value": "<extracted value if answering>",
             "target_field_name": "<field name if navigating back or changing>",
             "language": "<kn-IN or en-IN if switching>"
          }},
          "speechResponse": "<Natural, warm, conversational response in English>",
          "speechResponseKannada": "<Natural, grammatically fluent, conversational response in Kannada>"
        }}
        """
        raw = self._generate_with_fallback(prompt, is_json=True)
        if raw:
            try:
                clean_text = re.sub(r'```(?:json)?\s*', '', raw).strip().rstrip('`').strip()
                parsed = json.loads(clean_text)
                return UnderstandIntentResponse(**parsed)
            except Exception as e:
                print(f"[ALLY AI] Intent parse error: {e}")

        # Intelligent Fallback
        t_clean = transcript.strip().lower()
        if any(k in t_clean for k in ["stop", "quiet", "shut up", "pause", "ಸಾಕು", "ನಿಲ್ಲಿಸಿ"]):
            return UnderstandIntentResponse(
                intent="stop_talking",
                targetAction="stop_immediately",
                confidence=0.99,
                parameters={},
                speechResponse="Stopped.",
                speechResponseKannada="ನಿಲ್ಲಿಸಲಾಗಿದೆ."
            )
        
        return UnderstandIntentResponse(
            intent="field_answer",
            targetAction="process_field_input",
            confidence=0.85,
            parameters={"extracted_value": transcript},
            speechResponse=f"Got it: {transcript}",
            speechResponseKannada=f"ಸ್ವೀಕರಿಸಲಾಗಿದೆ: {transcript}"
        )

    async def create_task_plan(
        self,
        goal: str,
        url: str,
        elements: List[AnalyzedElementSchema],
        profile_data: Optional[Dict[str, Any]] = None,
        language: str = "en-IN"
    ) -> CreateTaskPlanResponse:
        """
        Dynamically analyzes DOM structure using Gemini to generate
        contextually tailored questions in English and fluent Kannada.
        """
        form_elements = [el for el in elements if el.type not in ['heading', 'paragraph', 'link', 'unknown', 'button']]
        steps: List[TaskStepSchema] = []
        profile = profile_data or {}

        elements_payload = []
        for el in form_elements:
            opts = [o.text for o in el.options] if el.options else []
            elements_payload.append({
                "id": el.id,
                "type": el.type,
                "label": el.label,
                "name": el.name,
                "placeholder": el.placeholder,
                "required": el.required,
                "options": opts
            })

        if elements_payload:
            prompt = f"""
            You are ALLY AI Assistant. Analyze these web form fields from "{url}" (Goal: "{goal}"):
            FIELDS: {json.dumps(elements_payload)}
            CITIZEN PROFILE: {json.dumps(profile)}

            For EACH field, generate:
            1. Contextual, clear English voice question prompt ("questionPrompt").
            2. Natural, grammatically correct, friendly Kannada question prompt ("kannadaPrompt"). If dropdown or radio options exist, include them naturally.
            3. Pre-filled value if it can be securely matched from the citizen profile ("value").
            4. Appropriate action: "fill_text", "select_option", "select_radio", "toggle_checkbox".

            Return ONLY a JSON list of steps:
            [
              {{
                "elementId": "<id>",
                "action": "<action>",
                "questionPrompt": "<English spoken question>",
                "kannadaPrompt": "<Kannada spoken question>",
                "value": "<matched profile value or null>"
              }}
            ]
            """
            raw = self._generate_with_fallback(prompt, is_json=True)
            if raw:
                try:
                    clean_text = re.sub(r'```(?:json)?\s*', '', raw).strip().rstrip('`').strip()
                    ai_steps_raw = json.loads(clean_text)
                    step_map = {s["elementId"]: s for s in ai_steps_raw if "elementId" in s}

                    for idx, el in enumerate(form_elements, start=1):
                        ai_step = step_map.get(el.id, {})
                        steps.append(TaskStepSchema(
                            id=f"step-{idx}",
                            stepNumber=idx,
                            action=ai_step.get("action", "select_option" if el.type == "select" else "select_radio" if el.type == "radio" else "fill_text"),
                            elementId=el.id,
                            elementLabel=el.label,
                            questionPrompt=ai_step.get("questionPrompt", f"What is your {el.label}?"),
                            kannadaPrompt=ai_step.get("kannadaPrompt", f"ದಯವಿಟ್ಟು ನಿಮ್ಮ {el.label} ತಿಳಿಸಿ."),
                            value=ai_step.get("value"),
                            valueSource="profile" if ai_step.get("value") else "user_voice",
                            status="pending",
                            requiresConfirmation=False
                        ))
                except Exception as e:
                    print(f"[ALLY AI] Dynamic plan generation error: {e}")

        # Fallback if AI unavailable
        if not steps:
            for idx, el in enumerate(form_elements, start=1):
                action = "select_option" if el.type == "select" else "select_radio" if el.type == "radio" else "fill_text"
                opts_txt = f" ({', '.join([o.text for o in el.options[:4]])})" if el.options else ""
                steps.append(TaskStepSchema(
                    id=f"step-{idx}",
                    stepNumber=idx,
                    action=action,
                    elementId=el.id,
                    elementLabel=el.label,
                    questionPrompt=f"Please provide your {el.label}{opts_txt}." if action == "fill_text" else f"Please select your {el.label}{opts_txt}.",
                    kannadaPrompt=f"ದಯವಿಟ್ಟು ನಿಮ್ಮ {el.label} ತಿಳಿಸಿ{opts_txt}.",
                    value=None,
                    valueSource="user_voice",
                    status="pending",
                    requiresConfirmation=False
                ))

        submit_btn = next((el for el in elements if el.type in ['submit', 'button'] and any(k in (el.label or '').lower() for k in ['submit', 'apply', 'proceed', 'send'])), None)
        steps.append(TaskStepSchema(
            id=f"step-{len(steps) + 1}",
            stepNumber=len(steps) + 1,
            action="confirm_submit",
            elementId=submit_btn.id if submit_btn else None,
            elementLabel="Submit Application",
            questionPrompt="All details have been filled. Would you like me to submit the application now?",
            kannadaPrompt="ಎಲ್ಲಾ ವಿವರಗಳನ್ನು ಭರ್ತಿ ಮಾಡಲಾಗಿದೆ. ನಾನು ಅರ್ಜಿಯನ್ನು ಈಗ ಸಲ್ಲಿಸಬೇಕೇ?",
            status="pending",
            requiresConfirmation=True
        ))

        import uuid
        from datetime import datetime, timezone

        task_plan = TaskPlanSchema(
            taskId=f"task-{str(uuid.uuid4())[:8]}",
            goal=goal or "Webpage Assistance Task",
            goalKannada="ವೆಬ್ ಪುಟದ ಸಹಾಯ ಕಾರ್ಯ",
            totalSteps=len(steps),
            currentStepIndex=0,
            steps=steps,
            status="in_progress",
            requiresExplicitSubmit=True,
            createdAt=datetime.now(timezone.utc).isoformat()
        )

        return CreateTaskPlanResponse(
            taskPlan=task_plan,
            speechAnnouncement=f"I have prepared a {len(steps)}-step guidance plan. Let's begin.",
            speechAnnouncementKannada=f"ನಾನು {len(steps)} ಹಂತಗಳ ಯೋಜನೆಯನ್ನು ಸಿದ್ಧಪಡಿಸಿದ್ದೇನೆ. ಬನ್ನಿ ಆರಂಭಿಸೋಣ."
        )

    async def smart_form_turn(
        self,
        transcript: str,
        form_state: List[Dict[str, Any]],
        language: str = "en-IN"
    ) -> Dict[str, Any]:
        """
        Conversational turn handler for Smart Friend mode.
        """
        empty_required = [f for f in form_state if f.get('isEmpty', True) and f.get('required', False)]

        form_state_summary = json.dumps([
            {
                "id": f.get("id"),
                "label": f.get("label"),
                "type": f.get("type"),
                "isEmpty": f.get("isEmpty", True),
                "currentValue": f.get("currentValue"),
                "required": f.get("required", False),
                "options": [o.get("text") for o in (f.get("options") or [])[:6]]
            }
            for f in form_state
        ], ensure_ascii=False)

        prompt = f"""
You are ALLY, a Smart Friend voice assistant for Indian digital forms.
CURRENT FORM STATE: {form_state_summary}
USER JUST SAID: "{transcript}"

INSTRUCTIONS:
1. Extract ALL entities from transcript that match form fields.
2. After filling, choose ONE next empty required field and ask a short question.
3. Be warm and human.

Return ONLY JSON:
{{
  "actions": [
    {{"type": "FILL", "targetId": "<relay-element-id>", "value": "<extracted value>"}}
  ],
  "spokenResponse": "<warm acknowledgement + ONE follow-up in {'Kannada' if language == 'kn-IN' else 'English'}>"
}}
"""
        raw = self._generate_with_fallback(prompt, is_json=True)
        if raw:
            try:
                clean = re.sub(r'```(?:json)?\s*', '', raw).strip().rstrip('`').strip()
                return json.loads(clean)
            except Exception as e:
                print(f"[ALLY AI] smart_form_turn error: {e}")

        # Rule-based fallback
        if empty_required:
            nxt = empty_required[0]
            label = nxt.get('label', 'next field')
            return {
                "actions": [],
                "spokenResponse": f"What is your {label}?" if language != 'kn-IN' else f"ದಯವಿಟ್ಟು ನಿಮ್ಮ {label} ತಿಳಿಸಿ."
            }
        return {
            "actions": [],
            "spokenResponse": "All fields look filled. Ready to submit?" if language != 'kn-IN' else "ಎಲ್ಲಾ ಕ್ಷೇತ್ರಗಳು ಭರ್ತಿಯಾಗಿವೆ. ಸಲ್ಲಿಸಲು ಸಿದ್ಧರೇ?"
        }

    async def explain_content(self, content: str, context: Optional[str] = None, language: str = "en-IN") -> ExplainContentResponse:
        """
        Dynamically simplifies complex legal, statutory, or official webpage text.
        """
        prompt = f"""
        You are ALLY, an empathetic accessibility assistant.
        Simplify this official/legal webpage content for a citizen:
        TEXT: "{content}"
        CONTEXT: "{context or ''}"

        Return JSON:
        {{
          "original": "{content[:200]}",
          "simplified": "<Clear, plain, jargon-free English explanation in 1-2 sentences>",
          "explanationKannada": "<Natural, fluent, easy-to-understand Kannada explanation>",
          "keyTakeaways": ["<Actionable point 1>", "<Actionable point 2>"]
        }}
        """
        raw = self._generate_with_fallback(prompt, is_json=True)
        if raw:
            try:
                clean_text = re.sub(r'```(?:json)?\s*', '', raw).strip().rstrip('`').strip()
                parsed = json.loads(clean_text)
                return ExplainContentResponse(**parsed)
            except Exception as e:
                print(f"[ALLY AI] Explain error: {e}")

        return ExplainContentResponse(
            original=content,
            simplified=content,
            explanationKannada="ಈ ಪುಟದ ವಿವರಗಳನ್ನು ಸರಳಗೊಳಿಸಿ ವಿವರಿಸಲಾಗುತ್ತಿದೆ.",
            keyTakeaways=["Review the information before proceeding."]
        )

    async def chat_completion(
        self,
        message: str,
        history: Optional[List[Dict[str, str]]] = None,
        language: str = "en-IN",
        page_context: Optional[Dict[str, Any]] = None
    ) -> Dict[str, Any]:
        """
        Dynamic chat conversational assistant.
        """
        system_instruction = f"""
        You are ALLY, an empathetic, intelligent, and helpful AI Accessibility Assistant for Indian Citizen Portals.
        Language: {language} (respond in natural {'Kannada' if language == 'kn-IN' else 'English'}).
        Page Context: {json.dumps(page_context or {})}
        Recent Chat History: {json.dumps(history or [])}
        Citizen Message: "{message}"

        Respond helpfully, concisely, and warmly in 2-3 sentences.
        """
        raw = self._generate_with_fallback(system_instruction, is_json=False)
        if raw:
            reply = re.sub(r'^```(?:json)?\s*', '', raw).rstrip('`').strip()
            if reply:
                return {
                    "response": reply,
                    "mode": "faq",
                    "spoken_response": reply
                }

        is_kn = language == "kn-IN"
        fallback = (
            "ನಮಸ್ಕಾರ! ನಾನು ಅಲೈ (ALLY) ಎಐ ಸಹಾಯಕ. ನೀವು ಗೂಗಲ್ ಫಾರ್ಮ್‌ಗಳು, ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು ಅಥವಾ ವೆಬ್‌ಸೈಟ್ ಸಹಾಯದ ಬಗ್ಗೆ ಪ್ರಶ್ನೆಗಳನ್ನು ಕೇಳಬಹುದು."
            if is_kn else
            "Hello! I am ALLY, your AI Accessibility Companion. Feel free to ask me anything about filling forms, navigating portals, or checking entitlements."
        )
        return {
            "response": fallback,
            "mode": "faq",
            "spoken_response": fallback
        }

    async def voice_form_fill(
        self,
        transcript: str,
        dom_fields: List[Dict[str, Any]],
        language: str = "en-IN"
    ) -> Dict[str, Any]:
        """
        Dynamically extracts and maps form field values from a citizen's spoken voice command.
        Understands natural English, Kannada, Hindi, and transliterated speech with hybrid AI + NLP engine.
        """
        t = transcript.strip()
        tl = t.lower()
        is_kn = language == "kn-IN" or any(c in t for c in ['ನನ್ನ', 'ಹೆಸರು', 'ದಿನಾಂಕ', 'ವಿಳಾಸ', 'ಗಂಡು', 'ಹೆಣ್ಣು', 'ಮೊಬೈಲ್', 'ಸಾಕು', 'ನಿಲ್ಲಿಸಿ', 'ಸಲ್ಲಿಸಿ', 'ಖಾಲಿ'])

        # Step 0: Instant Local Pre-Processor (<1ms response for voice commands)
        # 0a. Standalone Interrupt / Stop command (Immediately silence and transition to listen)
        if tl in ["interrupt", "please interrupt", "stop", "wait", "hold on", "listen", "pause", "be quiet", "stop talking", "stop speaking", "shut up", "ಸಾಕು", "ನಿಲ್ಲಿಸಿ", "ತಡಿ", "ಮಾತಾಡಬೇಡಿ"]:
            return {
                "actions": [{"type": "INTERRUPT_LISTEN"}],
                "spoken_confirmation": ""
            }

        # 0b. Form Reset / Clear Commands
        if re.search(r'\b(clear form|clear the form|reset form|reset the form|empty form|wipe form|ಫಾರ್ಮ್ ಖಾಲಿ|ಫಾರ್ಮ್ ಅನ್ನು ಖಾಲಿ ಮಾಡಿ|ಫಾರ್ಮ್ ತೆರವುಗೊಳಿಸಿ)\b', tl):
            return {
                "actions": [{"type": "CLEAR_FORM"}],
                "spoken_confirmation": "ಫಾರ್ಮ್ ಅನ್ನು ತೆರವುಗೊಳಿಸಲಾಗಿದೆ." if is_kn else "Form has been cleared."
            }

        # 0c. Specific Field Clear Commands (e.g. "clear email", "delete phone number", "remove name", "erase address")
        clear_field_match = re.search(r'\b(?:clear|delete|remove|erase|reset|ಖಾಲಿ ಮಾಡಿ|ತೆಗೆದುಹಾಕಿ)\s+(?:the\s+)?([a-zA-Z\u0C80-\u0CFF\s]+?)(?:\s+(?:field|input|box|entry|value))?$', tl)
        if clear_field_match and not any(k in tl for k in ['my name', 'is ', 'number is', 'email is', '@']):
            field_name_query = clear_field_match.group(1).strip()
            return {
                "actions": [{"type": "CLEAR_FIELD", "field_label": field_name_query}],
                "spoken_confirmation": f"{field_name_query} ಕ್ಷೇತ್ರವನ್ನು ತೆರವುಗೊಳಿಸಲಾಗಿದೆ." if is_kn else f"Cleared {field_name_query}."
            }

        # 0d. Scroll commands
        if any(k in tl for k in ["scroll down", "go down", "page down", "ಕೆಳಗೆ ಸ್ಕ್ರಾಲ್", "ಕೆಳಗೆ"]):
            return {
                "actions": [{"type": "SCROLL", "direction": "down"}],
                "spoken_confirmation": "ಪುಟವನ್ನು ಕೆಳಗೆ ಸ್ಕ್ರಾಲ್ ಮಾಡಲಾಗಿದೆ." if is_kn else "Scrolling page down."
            }
        if any(k in tl for k in ["scroll up", "go up", "page up", "ಮೇಲೆ ಸ್ಕ್ರಾಲ್", "ಮೇಲಕ್ಕೆ"]):
            return {
                "actions": [{"type": "SCROLL", "direction": "up"}],
                "spoken_confirmation": "ಪುಟವನ್ನು ಮೇಲೆ ಸ್ಕ್ರಾಲ್ ಮಾಡಲಾಗಿದೆ." if is_kn else "Scrolling page up."
            }
        if any(k in tl for k in ["go to top", "top of page", "scroll top", "ಮೇಲಕ್ಕೆ ಹೋಗಿ"]):
            return {
                "actions": [{"type": "SCROLL", "direction": "top"}],
                "spoken_confirmation": "ಪುಟದ ಆರಂಭಕ್ಕೆ ಹೋಗಲಾಗಿದೆ." if is_kn else "Scrolled to top of the page."
            }
        if any(k in tl for k in ["go to bottom", "bottom of page", "scroll bottom", "ಕೆಳಕ್ಕೆ ಹೋಗಿ"]):
            return {
                "actions": [{"type": "SCROLL", "direction": "bottom"}],
                "spoken_confirmation": "ಪುಟದ ಕೊನೆಗೆ ಹೋಗಲಾಗಿದೆ." if is_kn else "Scrolled to bottom of the page."
            }

        # 0e. Submit command
        if re.search(r'\b(submit|submit application|submit form|apply now|ಸಲ್ಲಿಸಿ|ಅರ್ಜಿ ಸಲ್ಲಿಸಿ)\b', tl):
            return {
                "actions": [{"type": "SUBMIT"}],
                "spoken_confirmation": "ಅರ್ಜಿಯನ್ನು ಸಲ್ಲಿಸಲಾಗುತ್ತಿದೆ." if is_kn else "Submitting your application."
            }

        # Step 1: Try Gemini LLM extraction first
        if self.api_key:
            system_prompt = f"""
            You are ALLY AI, an intelligent Voice Form Assistant.
            A citizen spoke: "{transcript}"
            Detected speech language: {language}

            Here are the active fields on the citizen's form / Google Form:
            {json.dumps(dom_fields, indent=2, ensure_ascii=False)}

            Task:
            1. Identify which fields the citizen provided answers for in their spoken utterance.
            2. Extract the exact value for each field.
               - For dates, format as YYYY-MM-DD.
               - For phone numbers, format as 10-digit number.
               - For radio/checkboxes/gender, match the option value (e.g. "Male", "Female").
               - For names, clean and capitalize correctly.
            3. Return a JSON object:
            {{
              "actions": [
                {{
                  "targetId": "<field_id>",
                  "value": "<extracted_value>",
                  "field_label": "<label>"
                }}
              ],
              "spoken_confirmation": "<friendly 1-sentence confirmation of what was filled in {'Kannada' if language == 'kn-IN' else 'English'}>"
            }}
            """
            raw = self._generate_with_fallback(system_prompt, is_json=True)
            if raw:
                try:
                    clean_text = re.sub(r'```(?:json)?\s*', '', raw).strip().rstrip('`').strip()
                    parsed = json.loads(clean_text)
                    if parsed.get("actions") and len(parsed["actions"]) > 0:
                        return parsed
                except Exception as e:
                    print(f"[ALLY AI] Voice Form Fill AI error: {e}")

        # Step 2: Comprehensive Multi-Lingual Entity & Navigation Engine (Rule-based + NLP)
        actions = []

        # 0b. Strip interrupt prefix if user says "interrupt, go to email" or "stop and fill my phone"
        t_stripped = re.sub(r'^(?:interrupt|please interrupt|stop|wait|hold on|listen|ಸಾಕು|ನಿಲ್ಲಿಸಿ|ತಡಿ)\s*[,.:;]?\s*(?:and\s+)?', '', t, flags=re.IGNORECASE).strip()
        if t_stripped:
            t = t_stripped
            tl = t.lower()

        # 0c. Scroll commands
        if any(k in tl for k in ["scroll down", "go down", "page down", "ಕೆಳಗೆ ಸ್ಕ್ರಾಲ್", "ಕೆಳಗೆ"]):
            return {
                "actions": [{"type": "SCROLL", "direction": "down"}],
                "spoken_confirmation": "ಪುಟವನ್ನು ಕೆಳಗೆ ಸ್ಕ್ರಾಲ್ ಮಾಡಲಾಗಿದೆ." if is_kn else "Scrolling page down."
            }
        if any(k in tl for k in ["scroll up", "go up", "page up", "ಮೇಲೆ ಸ್ಕ್ರಾಲ್", "ಮೇಲಕ್ಕೆ"]):
            return {
                "actions": [{"type": "SCROLL", "direction": "up"}],
                "spoken_confirmation": "ಪುಟವನ್ನು ಮೇಲೆ ಸ್ಕ್ರಾಲ್ ಮಾಡಲಾಗಿದೆ." if is_kn else "Scrolling page up."
            }
        if any(k in tl for k in ["go to top", "top of page", "scroll top", "ಮೇಲಕ್ಕೆ ಹೋಗಿ"]):
            return {
                "actions": [{"type": "SCROLL", "direction": "top"}],
                "spoken_confirmation": "ಪುಟದ ಆರಂಭಕ್ಕೆ ಹೋಗಲಾಗಿದೆ." if is_kn else "Scrolled to top of the page."
            }
        if any(k in tl for k in ["go to bottom", "bottom of page", "scroll bottom", "ಕೆಳಕ್ಕೆ ಹೋಗಿ"]):
            return {
                "actions": [{"type": "SCROLL", "direction": "bottom"}],
                "spoken_confirmation": "ಪುಟದ ಕೊನೆಗೆ ಹೋಗಲಾಗಿದೆ." if is_kn else "Scrolled to bottom of the page."
            }

        # 0c. Submit command
        if re.search(r'\b(submit|submit application|submit form|apply now|ಸಲ್ಲಿಸಿ|ಅರ್ಜಿ ಸಲ್ಲಿಸಿ)\b', tl):
            return {
                "actions": [{"type": "SUBMIT"}],
                "spoken_confirmation": "ಅರ್ಜಿಯನ್ನು ಸಲ್ಲಿಸಲಾಗುತ್ತಿದೆ." if is_kn else "Submitting your application."
            }

        def find_field(keywords: List[str], exclude: Optional[List[str]] = None) -> tuple[Optional[str], Optional[str]]:
            """Finds matching field in dom_fields by keywords."""
            for f in dom_fields:
                desc = f"{f.get('id','')} {f.get('label','')} {f.get('name','')} {f.get('placeholder','')} {f.get('aria_label','')}".lower()
                if exclude and any(ex in desc for ex in exclude):
                    continue
                if any(kw in desc for kw in keywords):
                    return f.get("id"), f.get("label") or keywords[0]
            return None, None

        # 0d. Field Navigation / Jump Command (e.g. "go to email", "jump to phone", "take me to address")
        nav_match = re.search(r'(?:go to|jump to|take me to|show me|scroll to|navigate to|ಹೋಗಿ)\s+([A-Za-z\u0C80-\u0CFF\s]+?)(?:\s+(?:field|input|box|section|question)|$)', tl)
        if nav_match and not any(k in tl for k in ['my name', 'is ', 'number is', 'email is', '@']):
            field_query = nav_match.group(1).strip()
            fid, flbl = find_field([field_query])
            if fid:
                return {
                    "actions": [{"type": "NAVIGATE", "targetId": fid, "field_label": flbl or field_query}],
                    "spoken_confirmation": f"{flbl or field_query} ಕ್ಷೇತ್ರಕ್ಕೆ ಕರೆದೊಯ್ಯಲಾಗಿದೆ." if is_kn else f"Redirected to {flbl or field_query}."
                }

        # 1. Email Address
        email_match = re.search(r'[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+', t)
        if not email_match:
            # Handle spoken "john at gmail dot com"
            spoken_email = re.search(r'([a-zA-Z0-9_.-]+)\s+at\s+([a-zA-Z0-9-]+)\s+dot\s+(com|in|org|edu|gov)', tl)
            if spoken_email:
                email_match_val = f"{spoken_email.group(1)}@{spoken_email.group(2)}.{spoken_email.group(3)}"
            else:
                email_match_val = None
        else:
            email_match_val = email_match.group(0)

        if email_match_val:
            fid, flbl = find_field(['email', 'mail', 'ಇಮೇಲ್'])
            actions.append({"targetId": fid or "email", "value": email_match_val, "field_label": flbl or "Email Address"})

        # 2. Phone / Mobile Number
        digits_only = re.sub(r'[\s-]', '', t)
        phone_match = re.search(r'(?:\+?91)?([6-9]\d{9})', digits_only) or re.search(r'\b[6-9]\d{9}\b', t)
        if phone_match:
            phone_val = phone_match.group(1) if phone_match.groups() and phone_match.group(1) else phone_match.group(0)
            fid, flbl = find_field(['phone', 'mobile', 'contact', 'telephone', 'ಮೊಬೈಲ್', 'ದೂರವಾಣಿ', 'ಸಂಪರ್ಕ'])
            actions.append({"targetId": fid or "phone", "value": phone_val, "field_label": flbl or "Mobile Number"})

        # 3. Date of Birth / Date
        date_val = None
        # Format: YYYY-MM-DD or DD/MM/YYYY or DD-MM-YYYY
        d_match = re.search(r'\b(\d{1,2})[-/.](\d{1,2})[-/.](\d{2,4})\b', t)
        if d_match:
            day, month, year = d_match.group(1), d_match.group(2), d_match.group(3)
            if len(year) == 2:
                year = f"19{year}" if int(year) > 25 else f"20{year}"
            date_val = f"{int(year):04d}-{int(month):02d}-{int(day):02d}"
        else:
            # Word format: "15th August 1999" or "August 15 2000"
            months = {
                "january": 1, "jan": 1, "february": 2, "feb": 2, "march": 3, "mar": 3,
                "april": 4, "apr": 4, "may": 5, "june": 6, "jun": 6, "july": 7, "jul": 7,
                "august": 8, "aug": 8, "september": 9, "sep": 9, "sept": 9, "october": 10, "oct": 10,
                "november": 11, "nov": 11, "december": 12, "dec": 12,
                "ಜನವರಿ": 1, "ಫೆಬ್ರವರಿ": 2, "ಮಾರ್ಚ್": 3, "ಏಪ್ರಿಲ್": 4, "ಮೇ": 5, "ಜೂನ್": 6,
                "ಜುಲೈ": 7, "ಆಗಸ್ಟ್": 8, "ಸೆಪ್ಟೆಂಬರ್": 9, "ಅಕ್ಟೋಬರ್": 10, "ನವೆಂಬರ್": 11, "ಡಿಸೆಂಬರ್": 12
            }
            for mname, mnum in months.items():
                m_match = re.search(rf'(\d{{1,2}})(?:st|nd|rd|th)?\s+{mname}\s+(\d{{4}})', tl) or \
                          re.search(rf'{mname}\s+(\d{{1,2}})(?:st|nd|rd|th)?\s+(\d{{4}})', tl)
                if m_match:
                    day = m_match.group(1)
                    year = m_match.group(2)
                    date_val = f"{int(year):04d}-{int(mnum):02d}-{int(day):02d}"
                    break

        if date_val:
            fid, flbl = find_field(['dob', 'birth', 'date of birth', 'ದಿನಾಂಕ', 'ಜನ್ಮ'])
            actions.append({"targetId": fid or "dob", "value": date_val, "field_label": flbl or "Date of Birth"})

        # 4. Gender
        gender_val = None
        if re.search(r'\b(female|woman|girl|ಮಹಿಳೆ|ಹೆಣ್ಣು)\b', tl):
            gender_val = "Female"
        elif re.search(r'\b(male|man|boy|ಪುರುಷ|ಗಂಡು)\b', tl):
            gender_val = "Male"
        elif re.search(r'\b(other|transgender|ಇತರೆ)\b', tl):
            gender_val = "Other"

        if gender_val:
            fid, flbl = find_field(['gender', 'sex', 'ಲಿಂಗ'])
            actions.append({"targetId": fid or "gender", "value": gender_val, "field_label": flbl or "Gender"})

        # 5. Full Name / Applicant Name
        name_patterns = [
            r'(?:my name is|i am|name is|this is|call me|ನನ್ನ ಹೆಸರು|ಹೆಸರು)\s+([A-Za-z\u0C80-\u0CFF\s]+?)(?=\s*[,.]|\s+(?:and|my|email|phone|mobile|dob|date|living|address|from|is|$))',
            r'^(?:fill\s+)?name\s+(?:as\s+)?([A-Za-z\u0C80-\u0CFF\s]+?)(?=\s*[,.]|\s+(?:and|my|email|phone|mobile|$))',
            r'(?:ನನ್ನ ಹೆಸರು|ಹೆಸರು)\s+([A-Za-z\u0C80-\u0CFF\s]+)'
        ]
        for np in name_patterns:
            m = re.search(np, t, re.IGNORECASE)
            if m:
                val = m.group(1).strip()
                if val and len(val) > 1 and val.lower() not in ['male', 'female', 'yes', 'no']:
                    fid, flbl = find_field(['name', 'applicant', 'student', 'ಹೆಸರು'], exclude=['father', 'mother', 'guardian', 'college', 'school'])
                    actions.append({"targetId": fid or "name", "value": val.title() if not is_kn else val, "field_label": flbl or "Full Name"})
                    break

        # 6. Father's / Mother's / Guardian Name
        father_match = re.search(r'(?:father(?:\'s)?\s+name\s+is|father\s+is|ತಂದೆಯ\s+ಹೆಸರು)\s+([A-Za-z\u0C80-\u0CFF\s]+?)(?=\s*[,.]|\s+(?:and|my|mother|address|$))', t, re.IGNORECASE)
        if father_match:
            f_val = father_match.group(1).strip()
            fid, flbl = find_field(['father', 'guardian', 'ತಂದೆ'])
            if fid:
                actions.append({"targetId": fid, "value": f_val.title() if not is_kn else f_val, "field_label": flbl or "Father's Name"})

        # 7. PIN Code
        pin_match = re.search(r'\b([1-9]\d{5})\b', t)
        if pin_match:
            pin_val = pin_match.group(1)
            fid, flbl = find_field(['pin', 'pincode', 'postal', 'zip', 'ಪಿನ್'])
            actions.append({"targetId": fid or "pincode", "value": pin_val, "field_label": flbl or "PIN Code"})

        # 8. Address / District / State
        addr_match = re.search(r'(?:address is|living at|live in|residence is|from|ವಿಳಾಸ|ವಾಸ)\s+([A-Za-z0-9\u0C80-\u0CFF\s,#\-/]+?)(?=\s*[,.]|\s+(?:and|pin|pincode|mobile|phone|email|$))', t, re.IGNORECASE)
        if addr_match:
            addr_val = addr_match.group(1).strip()
            if len(addr_val) > 2:
                fid, flbl = find_field(['address', 'residential', 'permanent', 'ವಿಳಾಸ', 'ವಾಸಸ್ಥಳ'])
                actions.append({"targetId": fid or "address", "value": addr_val, "field_label": flbl or "Address"})

        # 9. District / City
        cities = ["bengaluru", "bangalore", "mysuru", "mysore", "hubballi", "dharwad", "mangaluru", "mangalore", "belagavi", "kalaburagi", "tumakuru", "shivamogga", "udupi", "ballari", "davangere", "kolar", "hassan", "mandya", "ಬೆಂಗಳೂರು", "ಮೈಸೂರು", "ಮಂಗಳೂರು", "ಧಾರವಾಡ"]
        for city in cities:
            if city in tl:
                fid, flbl = find_field(['district', 'city', 'taluk', 'ಜಿಲ್ಲೆ', 'ನಗರ'])
                if fid:
                    actions.append({"targetId": fid, "value": city.capitalize(), "field_label": flbl or "District"})
                    break

        # 10. Aadhaar Number (12 digits)
        aadhaar_match = re.search(r'\b\d{4}\s?\d{4}\s?\d{4}\b', digits_only)
        if aadhaar_match:
            aadh_val = aadhaar_match.group(0)
            fid, flbl = find_field(['aadhaar', 'uid', 'id number', 'document number', 'ಆಧಾರ್'])
            actions.append({"targetId": fid or "aadhaar", "value": aadh_val, "field_label": flbl or "Aadhaar Number"})

        # 11. Marks / Percentage
        marks_match = re.search(r'\b(\d{1,3}(?:\.\d+)?)\s*(?:%|percent|ಅಂಕ|ಶೇಕಡ)\b', tl)
        if marks_match:
            m_val = f"{marks_match.group(1)}%"
            fid, flbl = find_field(['marks', 'percentage', 'score', 'ಅಂಕ', 'ಶೇಕಡ'])
            actions.append({"targetId": fid or "marks", "value": m_val, "field_label": flbl or "Marks Percentage"})

        # 12. College / School / Institution
        inst_match = re.search(r'(?:college is|school is|studying in|studying at|from\s+college|ಕಾಲೇಜು|ಶಾಲೆ)\s+([A-Za-z\u0C80-\u0CFF\s]+?)(?=\s*[,.]|\s+(?:and|my|marks|percentage|$))', t, re.IGNORECASE)
        if inst_match:
            inst_val = inst_match.group(1).strip()
            fid, flbl = find_field(['college', 'school', 'institution', 'university', 'ಕಾಲೇಜು', 'ಶಾಲೆ'])
            if fid:
                actions.append({"targetId": fid, "value": inst_val.title() if not is_kn else inst_val, "field_label": flbl or "Institution"})

        # Deduplicate actions by targetId
        seen_targets = set()
        unique_actions = []
        for act in actions:
            tid = act.get("targetId")
            if tid and tid not in seen_targets:
                seen_targets.add(tid)
                unique_actions.append(act)

        # Build natural confirmation speech
        count = len(unique_actions)
        if count > 0:
            field_names = [a.get("field_label") or a.get("targetId") for a in unique_actions]
            if is_kn:
                spoken = f"✓ {count} ವಿವರಗಳನ್ನು ನಮೂದಿಸಲಾಗಿದೆ: {', '.join(field_names)}."
            else:
                spoken = f"✓ Successfully populated {count} field{'s' if count > 1 else ''}: {', '.join(field_names)}."
        else:
            if is_kn:
                spoken = "ಕ್ಷಮಿಸಿ, ಈ ವಿವರಗಳನ್ನು ಹೊಂದಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಹೆಸರು, ಮೊಬೈಲ್, ಅಥವಾ ಇಮೇಲ್ ವಿವರಗಳನ್ನು ಮಾತನಾಡಿ."
            else:
                spoken = "I heard you, but couldn't match a specific form field. Please specify your name, email, phone, or answer."

        return {
            "actions": unique_actions,
            "spoken_confirmation": spoken
        }

    async def translate_batch(
        self,
        texts: List[str],
        target_language: str = "kn"
    ) -> Dict[str, str]:
        """
        Translates a batch of webpage text snippets to the target language ('kn' for Kannada, 'en' for English).
        Combines fast in-memory cache, Google Translate Web API, and Gemini AI with parallel async requests.
        """
        if not texts:
            return {}

        results: Dict[str, str] = {}
        missing: List[str] = []

        # 1. Check local in-memory cache
        for text in texts:
            clean = text.strip()
            if not clean:
                continue
            
            # Numeric or punctuation only
            if re.match(r'^[\d\s.,:;()/\-+*#@!$%&]+$', clean):
                results[text] = text
                continue

            cache_key = f"{target_language}:{clean.lower()}"
            if cache_key in _TRANSLATION_CACHE:
                results[text] = _TRANSLATION_CACHE[cache_key]
            elif target_language == 'kn' and clean.lower() in _TRANSLATION_CACHE:
                results[text] = _TRANSLATION_CACHE[clean.lower()]
            elif target_language == 'en' and f"kn_en:{clean}" in _TRANSLATION_CACHE:
                results[text] = _TRANSLATION_CACHE[f"kn_en:{clean}"]
            else:
                missing.append(text)

        if not missing:
            return results

        # 2. Parallel translation via Google Translate Web API
        async def translate_single_gtx(txt: str, target: str, client: httpx.AsyncClient) -> tuple[str, str]:
            try:
                encoded = urllib.parse.quote(txt)
                url = f"https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl={target}&dt=t&q={encoded}"
                resp = await client.get(url, timeout=6.0)
                if resp.status_code == 200:
                    data = resp.json()
                    translated_text = "".join([item[0] for item in data[0] if item and item[0]])
                    if translated_text:
                        return txt, translated_text
            except Exception as e:
                pass
            return txt, ""

        try:
            async with httpx.AsyncClient() as http_client:
                tasks = [translate_single_gtx(txt, "kn" if target_language.startswith("kn") else "en", http_client) for txt in missing[:80]]
                gtx_results = await asyncio.gather(*tasks, return_exceptions=True)
                
                still_missing = []
                for item in gtx_results:
                    if isinstance(item, tuple) and item[1]:
                        orig, trans = item
                        results[orig] = trans
                        # Cache it
                        _TRANSLATION_CACHE[f"{target_language}:{orig.strip().lower()}"] = trans
                    elif isinstance(item, tuple):
                        still_missing.append(item[0])

                missing = still_missing
        except Exception as e:
            print(f"[ALLY AI] Google Translate Web Error: {e}")

        # 3. If any texts are still missing and Gemini is configured, use Gemini batch translation
        if missing and self.api_key:
            lang_name = "Kannada (ಕನ್ನಡ)" if target_language.startswith("kn") else "English"
            prompt = f"""
            You are an expert Webpage Translator.
            Translate the following list of webpage text snippets into {lang_name}.
            Ensure authentic cultural context, appropriate administrative terminology, and preserve formatting.

            Input strings:
            {json.dumps(missing[:50], ensure_ascii=False)}

            Return a JSON object:
            {{
              "translations": {{
                "original string": "translated string"
              }}
            }}
            """
            raw = self._generate_with_fallback(prompt, is_json=True)
            if raw:
                try:
                    clean_text = re.sub(r'```(?:json)?\s*', '', raw).strip().rstrip('`').strip()
                    parsed = json.loads(clean_text)
                    for k, v in parsed.get("translations", {}).items():
                        results[k] = v
                        _TRANSLATION_CACHE[f"{target_language}:{k.strip().lower()}"] = v
                except Exception as e:
                    print(f"[ALLY AI] Gemini Translation Batch Error: {e}")

        return results


ai_service = AIService()
