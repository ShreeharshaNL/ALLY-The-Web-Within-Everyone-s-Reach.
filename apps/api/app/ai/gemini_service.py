import json
import re
from typing import Dict, Any, List, Optional
from app.core.config import settings
from app.schemas.schemas import (
    AnalyzedElementSchema, TaskPlanSchema, TaskStepSchema,
    UnderstandIntentResponse, CreateTaskPlanResponse,
    ExplainContentResponse, ExtractFieldsResponse
)

# Rule-based fallback dictionary for Indian Kannada translations & prompts
FIELD_PROMPTS_KN = {
    "full_name": "ದಯವಿಟ್ಟು ನಿಮ್ಮ ಪೂರ್ಣ ಹೆಸರನ್ನು ತಿಳಿಸಿ.",
    "dob": "ದಯವಿಟ್ಟು ನಿಮ್ಮ ಜನ್ಮ ದಿನಾಂಕವನ್ನು ತಿಳಿಸಿ (ಉದಾಹರಣೆಗೆ 12 ಮಾರ್ಚ್ 2000).",
    "gender": "ದಯವಿಟ್ಟು ನಿಮ್ಮ ಲಿಂಗವನ್ನು ಆಯ್ಕೆ ಮಾಡಿ: ಪುರುಷ, ಮಹಿಳೆ ಅಥವಾ ಇತರೆ.",
    "phone": "ದಯವಿಟ್ಟು ನಿಮ್ಮ 10 ಅಂಕಿಗಳ ಮೊಬೈಲ್ ಸಂಖ್ಯೆಯನ್ನು ತಿಳಿಸಿ.",
    "email": "ದಯವಿಟ್ಟು ನಿಮ್ಮ ಇಮೇಲ್ ವಿಳಾಸವನ್ನು ತಿಳಿಸಿ.",
    "address": "ದಯವಿಟ್ಟು ನಿಮ್ಮ ಸಂಪೂರ್ಣ ವಿಳಾಸವನ್ನು ತಿಳಿಸಿ.",
    "district": "ದಯವಿಟ್ಟು ನಿಮ್ಮ ಜಿಲ್ಲೆಯನ್ನು ಆಯ್ಕೆ ಮಾಡಿ.",
    "state": "ದಯವಿಟ್ಟು ನಿಮ್ಮ ರಾಜ್ಯವನ್ನು ತಿಳಿಸಿ.",
    "pincode": "ದಯವಿಟ್ಟು ನಿಮ್ಮ 6 ಅಂಕಿಗಳ ಪಿನ್ ಕೋಡ್ ತಿಳಿಸಿ.",
    "income": "ದಯವಿಟ್ಟು ನಿಮ್ಮ ವಾರ್ಷಿಕ ಕುಟುಂಬ ಆದಾಯವನ್ನು ತಿಳಿಸಿ.",
    "declaration": "ದಯವಿಟ್ಟು ನಿಯಮಗಳನ್ನು ಒಪ್ಪಿಕೊಳ್ಳಲು 'ಸರಿ' ಅಥವಾ 'ಒಪ್ಪುತ್ತೇನೆ' ಎಂದು ಹೇಳಿ."
}

def classify_field_semantic(label: str, name: str = "", placeholder: str = "", el_type: str = "") -> str:
    combined = f"{label} {name} {placeholder} {el_type}".lower()
    if any(k in combined for k in ["full name", "applicant name", "candidate name", "name"]) and not any(k in combined for k in ["father", "mother", "district"]):
        return "full_name"
    if any(k in combined for k in ["date of birth", "dob", "birth date"]) or el_type == "date":
        return "dob"
    if any(k in combined for k in ["gender", "sex"]):
        return "gender"
    if any(k in combined for k in ["mobile", "phone", "contact"]) or el_type == "tel":
        return "phone"
    if any(k in combined for k in ["email", "e-mail"]) or el_type == "email":
        return "email"
    if any(k in combined for k in ["district", "jilla", "zilla"]):
        return "district"
    if any(k in combined for k in ["state", "rajya"]):
        return "state"
    if any(k in combined for k in ["pincode", "pin code", "postal code", "zip"]):
        return "pincode"
    if any(k in combined for k in ["income", "annual income", "salary"]):
        return "income"
    if any(k in combined for k in ["address", "street", "residential", "door"]):
        return "address"
    if any(k in combined for k in ["declare", "declaration", "agree", "terms", "checkbox"]) or el_type == "checkbox":
        return "declaration"
    return "general"

class AIService:
    def __init__(self):
        self.api_key = settings.GEMINI_API_KEY
        self.model_name = settings.GEMINI_MODEL
        self.client = None
        
        if self.api_key:
            try:
                import google.generativeai as genai
                genai.configure(api_key=self.api_key)
                self.client = genai.GenerativeModel(self.model_name)
            except Exception as e:
                print(f"[ALLY AI] Gemini init warning: {e}. Falling back to rule-based engine.")

    async def understand_intent(self, transcript: str, language: str = "en-IN", page_context: Optional[Dict[str, Any]] = None) -> UnderstandIntentResponse:
        t_clean = transcript.strip().lower()
        
        # 1. Switch language intent
        if any(k in t_clean for k in ["switch to kannada", "kannada please", "kannadadalli matadi", "kannada", "ಕನ್ನಡ"]):
            return UnderstandIntentResponse(
                intent="switch_language",
                targetAction="set_language",
                confidence=0.98,
                parameters={"language": "kn-IN"},
                speechResponse="Language switched to Kannada.",
                speechResponseKannada="ಭಾಷೆಯನ್ನು ಕನ್ನಡಕ್ಕೆ ಬದಲಾಯಿಸಲಾಗಿದೆ. ನಾನು ನಿಮಗೆ ಹೇಗೆ ಸಹಾಯ ಮಾಡಲಿ?"
            )
        if any(k in t_clean for k in ["switch to english", "english please", "in english", "english"]):
            return UnderstandIntentResponse(
                intent="switch_language",
                targetAction="set_language",
                confidence=0.98,
                parameters={"language": "en-IN"},
                speechResponse="Language switched to English. How can I help you?",
                speechResponseKannada="ಭಾಷೆಯನ್ನು ಇಂಗ್ಲಿಷ್‌ಗೆ ಬದಲಾಯಿಸಲಾಗಿದೆ."
            )

        # 2. Fill Form Intent
        if any(k in t_clean for k in ["fill this form", "apply for this", "complete this form", "fill form", "form fill madi", "form thumbisi", "ಫಾರ್ಮ್ ಭರ್ತಿ"]):
            return UnderstandIntentResponse(
                intent="fill_form",
                targetAction="start_form_task",
                confidence=0.95,
                parameters={},
                speechResponse="I will guide you through this form step by step. Let's begin.",
                speechResponseKannada="ನಾನು ಈ ಫಾರ್ಮ್ ಅನ್ನು ಹಂತ-ಹಂತವಾಗಿ ಭರ್ತಿ ಮಾಡಲು ನಿಮಗೆ ಮಾರ್ಗದರ್ಶನ ನೀಡುತ್ತೇನೆ. ಬನ್ನಿ ಆರಂಭಿಸೋಣ."
            )

        # 3. Read Page Intent
        if any(k in t_clean for k in ["read this page", "read page", "read out", "puta odi", "ಪುಟ ಓದಿ"]):
            return UnderstandIntentResponse(
                intent="read_page",
                targetAction="read_page_content",
                confidence=0.96,
                parameters={},
                speechResponse="Reading page summary and main sections.",
                speechResponseKannada="ಪುಟದ ವಿವರಗಳನ್ನು ಮತ್ತು ಮುಖ್ಯಾಂಶಗಳನ್ನು ಓದಲಾಗುತ್ತಿದೆ."
            )

        # 4. Read Headings Intent
        if any(k in t_clean for k in ["read headings", "read the headings", "headings please", "mukhyamshagalu"]):
            return UnderstandIntentResponse(
                intent="read_headings",
                targetAction="read_page_headings",
                confidence=0.95,
                parameters={},
                speechResponse="Reading the headings on this page.",
                speechResponseKannada="ಈ ಪುಟದಲ್ಲಿರುವ ಪ್ರಮುಖ ಶೀರ್ಷಿಕೆಗಳನ್ನು ಓದಲಾಗುತ್ತಿದೆ."
            )

        # 5. Explain / Simplify Intent
        if any(k in t_clean for k in ["explain this", "what does this mean", "simplify", "vivarisi", "ವಿವರಿಸಿ"]):
            return UnderstandIntentResponse(
                intent="explain_page",
                targetAction="explain_content",
                confidence=0.93,
                parameters={},
                speechResponse="Here is a simple explanation of this page.",
                speechResponseKannada="ಈ ಪುಟದ ಸರಳ ವಿವರಣೆ ಇಲ್ಲಿದೆ."
            )

        # 6. Confirm / Submit Intent
        if any(k in t_clean for k in ["yes submit", "submit", "confirm submit", "ha sallisiri", "ಹೌದು ಸಲ್ಲಿಸಿ", "ಸಲ್ಲಿಸಿ"]):
            return UnderstandIntentResponse(
                intent="confirm_action",
                targetAction="execute_submit",
                confidence=0.97,
                parameters={},
                speechResponse="Submitting the form with your confirmation.",
                speechResponseKannada="ನಿಮ್ಮ ದೃಢೀಕರಣದೊಂದಿಗೆ ಫಾರ್ಮ್ ಅನ್ನು ಸಲ್ಲಿಸಲಾಗುತ್ತಿದೆ."
            )

        # 7. Cancel / Stop Intent
        if any(k in t_clean for k in ["stop", "cancel", "nillisi", "ಬೇಡ", "ನಿಲ್ಲಿಸಿ"]):
            return UnderstandIntentResponse(
                intent="cancel_action",
                targetAction="stop_current_action",
                confidence=0.98,
                parameters={},
                speechResponse="Stopped current action.",
                speechResponseKannada="ಪ್ರಸ್ತುತ ಕ್ರಿಯೆಯನ್ನು ನಿಲ್ಲಿಸಲಾಗಿದೆ."
            )

        # 8. Navigate back
        if any(k in t_clean for k in ["go back", "previous page", "back", "ಹಿಂದೆ", "ಹಿಂದಿನ ಪುಟ"]):
            return UnderstandIntentResponse(
                intent="navigate_back",
                targetAction="history_back",
                confidence=0.96,
                parameters={},
                speechResponse="Going back to the previous page.",
                speechResponseKannada="ಹಿಂದಿನ ಪುಟಕ್ಕೆ ಹೋಗುತ್ತಿದ್ದೇನೆ."
            )

        # 9. High contrast toggle
        if any(k in t_clean for k in ["high contrast", "dark mode", "contrast", "ಹೈ ಕಾಂಟ್ರಾಸ್ಟ್"]):
            return UnderstandIntentResponse(
                intent="high_contrast",
                targetAction="toggle_high_contrast",
                confidence=0.94,
                parameters={},
                speechResponse="Toggling high contrast mode.",
                speechResponseKannada="ಹೈ ಕಾಂಟ್ರಾಸ್ಟ್ ಮೋಡ್ ಬದಲಾಯಿಸಲಾಗುತ್ತಿದೆ."
            )

        # 10. LLM evaluation if available
        if self.client:
            try:
                prompt = f"""
You are ALLY AI, an accessibility assistant for Indian Digital Services.
Classify the user's voice command into ONE intent.

User said: "{transcript}"
Page URL: {page_context.get('url', '') if page_context else ''}
Page title: {page_context.get('title', '') if page_context else ''}

Available intents:
- fill_form: user wants to fill a form
- read_page: user wants the page read aloud
- read_headings: user wants headings read
- explain_page: user wants a plain-language explanation
- switch_language: user wants to switch to Kannada or English
- navigate_back: user wants to go to the previous page
- navigate_submit: user wants to submit the current form
- high_contrast: user wants to toggle high-contrast/dark mode
- stop: user wants to close or stop the assistant
- field_answer: user is answering a form field question
- general_query: any other question or request

Return ONLY valid JSON, no markdown:
{{
  "intent": "<intent_name>",
  "targetAction": "<action_slug>",
  "confidence": 0.9,
  "parameters": {{}},
  "speechResponse": "<brief friendly English response>",
  "speechResponseKannada": "<brief friendly Kannada response>"
}}
"""
                response = self.client.generate_content(prompt)
                clean_text = re.sub(r'```(?:json)?\s*', '', response.text).strip().rstrip('```').strip()
                parsed = json.loads(clean_text)
                return UnderstandIntentResponse(**parsed)
            except Exception as e:
                print(f"[ALLY AI] LLM error: {e}")

        # Default fallback
        return UnderstandIntentResponse(
            intent="field_answer",
            targetAction="process_field_input",
            confidence=0.8,
            parameters={"value": transcript},
            speechResponse=f"Received: {transcript}",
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
        Screen-aware task plan builder.
        - Skips fields already filled (isEmpty=False on the live DOM snapshot).
        - Pre-fills from user profile where available.
        - Produces natural spoken prompts.
        """
        form_elements = [
            el for el in elements
            if el.type not in ['heading', 'paragraph', 'link', 'unknown', 'button', 'submit']
        ]

        steps: List[TaskStepSchema] = []
        profile = profile_data or {}
        step_idx = 1
        auto_filled_count = 0
        skipped_count = 0

        for el in form_elements:
            semantic_type = classify_field_semantic(
                el.label, el.name or "", el.placeholder or "", el.type
            )

            action_type = "fill_text"
            if el.type == "select":    action_type = "select_option"
            elif el.type == "checkbox": action_type = "toggle_checkbox"
            elif el.type == "radio":    action_type = "select_radio"

            # ── Screen-aware skip: field already has a live value ───────────────
            # isEmpty is captured by DOMAnalyzer from the actual live DOM value.
            # If the field is NOT empty, the user already filled it — skip it.
            el_is_empty = getattr(el, 'isEmpty', True)   # default True = treat as needing fill
            if el_is_empty is False:
                skipped_count += 1
                continue

            # ── Profile pre-fill ───────────────────────────────────────────────
            profile_val = None
            if semantic_type == "full_name" and profile.get("fullName"):
                profile_val = profile["fullName"]
            elif semantic_type == "dob" and profile.get("dob"):
                profile_val = profile["dob"]
            elif semantic_type == "gender" and profile.get("gender"):
                profile_val = profile["gender"]
            elif semantic_type == "phone" and profile.get("phoneNumber"):
                profile_val = profile["phoneNumber"]
            elif semantic_type == "email" and profile.get("email"):
                profile_val = profile["email"]
            elif semantic_type == "state" and profile.get("state"):
                profile_val = profile["state"]
            elif semantic_type == "district" and profile.get("district"):
                profile_val = profile["district"]
            elif semantic_type == "pincode" and profile.get("pinCode"):
                profile_val = profile["pinCode"]
            elif semantic_type == "address" and profile.get("address"):
                profile_val = profile["address"]

            if profile_val:
                auto_filled_count += 1

            # ── Build spoken prompt ───────────────────────────────────────────
            options_list = []
            if el.options:
                options_list = [opt.text for opt in el.options if opt.text and opt.value != ""]

            if el.type == "select":
                if options_list:
                    opt_preview = ", ".join(options_list[:4])
                    if len(options_list) > 4:
                        opt_preview += f", and {len(options_list) - 4} more"
                    q_en = f"Please choose your {el.label}. Options are: {opt_preview}."
                    q_kn = f"ದಯವಿಟ್ಟು ನಿಮ್ಮ {el.label} ಆಯ್ಕೆ ಮಾಡಿ: {opt_preview}."
                else:
                    q_en = f"Please select your {el.label} from the dropdown."
                    q_kn = f"ದಯವಿಟ್ಟು ನಿಮ್ಮ {el.label} ಅನ್ನು ಡ್ರಾಪ್‌ಡೌನ್‌ನಿಂದ ಆಯ್ಕೆ ಮಾಡಿ."
            elif el.type == "radio":
                if options_list:
                    opt_text = ", ".join(options_list)
                    q_en = f"What is your {el.label}? Say one of: {opt_text}."
                    q_kn = f"ನಿಮ್ಮ {el.label} ಆಯ್ಕೆ ಮಾಡಿ: {opt_text}."
                else:
                    q_en = f"What is your {el.label}?"
                    q_kn = FIELD_PROMPTS_KN.get(semantic_type, f"ದಯವಿಟ್ಟು ನಿಮ್ಮ {el.label} ತಿಳಿಸಿ.")
            elif el.type == "checkbox":
                q_en = f"Do you agree to the declaration? Say yes or no."
                q_kn = "ದಯವಿಟ್ಟು ಘೋಷಣೆಯನ್ನು ಒಪ್ಪಿಕೊಳ್ಳಲು 'ಒಪ್ಪುತ್ತೇನೆ' ಅಥವಾ 'ಬೇಡ' ಎಂದು ಹೇಳಿ."
            else:
                q_en = f"What is your {el.label}?"
                q_kn = FIELD_PROMPTS_KN.get(semantic_type, f"ದಯವಿಟ್ಟು ನಿಮ್ಮ {el.label} ತಿಳಿಸಿ.")

            step = TaskStepSchema(
                id=f"step-{step_idx}",
                stepNumber=step_idx,
                action=action_type,
                elementId=el.id,
                elementLabel=el.label,
                questionPrompt=q_en,
                kannadaPrompt=q_kn,
                value=profile_val,
                valueSource=f"profile.{semantic_type}" if profile_val else "user_voice",
                status="pending",
                requiresConfirmation=False
            )
            steps.append(step)
            step_idx += 1

        # Mandatory final confirmation before submit
        submit_btn = next(
            (el for el in elements
             if el.type in ['submit', 'button']
             and any(k in (el.label or '').lower() for k in ['submit', 'apply', 'proceed', 'send'])),
            None
        )
        steps.append(TaskStepSchema(
            id=f"step-{step_idx}",
            stepNumber=step_idx,
            action="confirm_submit",
            elementId=submit_btn.id if submit_btn else None,
            elementLabel="Submit Application",
            questionPrompt="I've filled all the required fields. Please review the form. Say yes to submit or no to cancel.",
            kannadaPrompt="ನಾನು ಎಲ್ಲಾ ವಿವರಗಳನ್ನು ಭರ್ತಿ ಮಾಡಿದ್ದೇನೆ. ದಯವಿಟ್ಟು ಪರಿಶೀಲಿಸಿ. ಸಲ್ಲಿಸಲು 'ಹೌದು' ಅಥವಾ ರದ್ದು ಮಾಡಲು 'ಬೇಡ' ಎಂದು ಹೇಳಿ.",
            status="pending",
            requiresConfirmation=True
        ))

        import uuid
        from datetime import datetime, timezone

        task_plan = TaskPlanSchema(
            taskId=f"task-{str(uuid.uuid4())[:8]}",
            goal=goal or "Complete Citizen Service Application",
            goalKannada="ನಾಗರಿಕ ಸೇವಾ ಅರ್ಜಿಯನ್ನು ಪೂರ್ಣಗೊಳಿಸಿ",
            totalSteps=len(steps),
            currentStepIndex=0,
            steps=steps,
            status="in_progress",
            requiresExplicitSubmit=True,
            createdAt=datetime.now(timezone.utc).isoformat()
        )

        skipped_note = f" {skipped_count} fields you already filled were skipped." if skipped_count else ""
        auto_note = f" {auto_filled_count} fields will be auto-filled from your profile." if auto_filled_count else ""
        announcement_en = f"I found {len(steps) - 1} field{'s' if len(steps) - 1 != 1 else ''} to fill.{skipped_note}{auto_note} Let's begin."
        announcement_kn = f"ನಾನು {len(steps) - 1} ಕ್ಷೇತ್ರಗಳನ್ನು ಕಂಡಿದ್ದೇನೆ.{' ' + str(skipped_count) + ' ಕ್ಷೇತ್ರಗಳನ್ನು ನೀವು ಭರ್ತಿ ಮಾಡಿದ್ದೀರಿ.' if skipped_count else ''} ಬನ್ನಿ ಆರಂಭಿಸೋಣ."

        return CreateTaskPlanResponse(
            taskPlan=task_plan,
            speechAnnouncement=announcement_en,
            speechAnnouncementKannada=announcement_kn
        )

    async def smart_form_turn(
        self,
        transcript: str,
        form_state: List[Dict[str, Any]],
        language: str = "en-IN"
    ) -> Dict[str, Any]:
        """
        Conversational turn handler for Smart Friend mode.

        Given:
          - transcript: what the user just said (may contain multiple field values in one breath)
          - form_state: live DOM snapshot [{id, label, currentValue, isEmpty, type, options}]

        Returns:
          - actions: [{type: 'FILL', targetId, value}]
          - spokenResponse: acknowledge filled fields + ask ONE follow-up for next empty required field
        """
        empty_required = [f for f in form_state if f.get('isEmpty', True) and f.get('required', False)]

        if self.client:
            try:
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
You are ALLY, a Smart Friend voice assistant for Indian government digital forms.
You are mid-conversation helping a user fill a form.

CURRENT FORM STATE (live DOM values):
{form_state_summary}

USER JUST SAID (may contain answers for multiple fields in one breath):
"{transcript}"

INSTRUCTIONS:
1. Extract ALL entities from the transcript that match form fields, even if the user mentioned several things in one sentence (e.g. "my name is Rahul and I'm from Mysuru" → fill Name AND District).
2. NEVER ask for a field that has isEmpty=false — it is already filled.
3. After filling, choose exactly ONE next empty required field and ask a short, natural conversational question for it.
4. Be warm and human: acknowledge what was filled before asking the next question.
5. If the user's transcript contains NO extractable field values, just ask for the next empty required field.

Return ONLY valid JSON (no markdown):
{{
  "actions": [
    {{"type": "FILL", "targetId": "<relay-element-id>", "value": "<extracted value>"}}
  ],
  "spokenResponse": "<warm acknowledgement + ONE follow-up question in {'Kannada' if language == 'kn-IN' else 'English'}>"
}}
"""
                response = self.client.generate_content(prompt)
                clean = re.sub(r'```(?:json)?\s*', '', response.text).strip().rstrip('```').strip()
                return json.loads(clean)
            except Exception as e:
                print(f"[ALLY AI] smart_form_turn LLM error: {e}")

        # Rule-based fallback: just ask the next empty required field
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
        if self.client:
            try:
                prompt = f"""
                You are ALLY Accessibility Assistant. Simplify the following bureaucratic/government text for a citizen who needs plain language:
                ORIGINAL TEXT:
                "{content}"

                Return ONLY a JSON object:
                {{
                  "original": "{content[:200]}",
                  "simplified": "<easy to understand 1-2 sentence plain English>",
                  "explanationKannada": "<simple Kannada translation and explanation>",
                  "keyTakeaways": ["<takeaway 1>", "<takeaway 2>"]
                }}
                """
                response = self.client.generate_content(prompt)
                clean_text = re.sub(r'```(?:json)?', '', response.text).strip()
                parsed = json.loads(clean_text)
                return ExplainContentResponse(**parsed)
            except Exception as e:
                print(f"[ALLY AI] Explain Gemini error: {e}")

        # Intelligent Fallback Simplification
        simplified = content
        if "domicile" in content.lower() or "documentary evidence" in content.lower():
            simplified = "You need to provide a document (such as Ration Card or Voter ID) that proves you live at this address."
        elif "furnished" in content.lower() or "stipulated" in content.lower():
            simplified = "Please provide the requested documents before the given deadline to avoid delays."
        elif "penal" in content.lower() or "perjury" in content.lower():
            simplified = "By submitting, you confirm that all information provided is true and accurate to your knowledge."
        else:
            simplified = f"This section explains the requirements and rules for completing your application."

        return ExplainContentResponse(
            original=content,
            simplified=simplified,
            explanationKannada="ನಿಮ್ಮ ಅರ್ಜಿಯನ್ನು ಪೂರ್ಣಗೊಳಿಸಲು ಅಗತ್ಯವಿರುವ ದಾಖಲೆಗಳನ್ನು ಮತ್ತು ನಿಯಮಗಳನ್ನು ಈ ವಿಭಾಗವು ವಿವರಿಸುತ್ತದೆ.",
            keyTakeaways=[
                "Ensure all entered information matches your official documents.",
                "Review the summary before submitting."
            ]
        )

    async def simplify_content(self, content: str, context: Optional[str] = None, language: str = "en-IN") -> ExplainContentResponse:
        """
        Simplifies content for low-literacy or cognitive accessibility.
        Uses simpler vocabulary, shorter sentences, and clearer structure.
        """
        if self.client:
            try:
                prompt = f"""
                You are ALLY Accessibility Assistant. Simplify the following text for someone with low literacy or cognitive difficulties.
                Use very simple words, short sentences, and clear structure.
                ORIGINAL TEXT:
                "{content}"

                Return ONLY a JSON object:
                {{
                  "original": "{content[:200]}",
                  "simplified": "<very simple 1-2 sentence explanation using basic words>",
                  "explanationKannada": "<simple Kannada translation using basic vocabulary>",
                  "keyTakeaways": ["<simple takeaway 1>", "<simple takeaway 2>"]
                }}
                """
                response = self.client.generate_content(prompt)
                clean_text = re.sub(r'```(?:json)?', '', response.text).strip()
                parsed = json.loads(clean_text)
                return ExplainContentResponse(**parsed)
            except Exception as e:
                print(f"[ALLY AI] Simplify Gemini error: {e}")

        simplified = content
        if "domicile" in content.lower() or "documentary evidence" in content.lower():
            simplified = "You need a paper that shows you live here. Like a ration card or voter ID."
        elif "furnished" in content.lower() or "stipulated" in content.lower():
            simplified = "Give the papers they ask for before the deadline."
        elif "penal" in content.lower() or "perjury" in content.lower():
            simplified = "You promise everything you wrote is true."
        else:
            simplified = "This part tells you what papers you need and what rules to follow."

        return ExplainContentResponse(
            original=content,
            simplified=simplified,
            explanationKannada="ಈ ಭಾಗ ನಿಮಗೆ ಯಾವ ದಾಖಲೆಗಳು ಬೇಕು ಮತ್ತು ಯಾವ ನಿಯಮಗಳನ್ನು ಪಾಲಿಸಬೇಕು ಎಂದು ತಿಳಿಸುತ್ತದೆ.",
            keyTakeaways=[
                "Use simple words and short sentences.",
                "Ask for help if something is not clear."
            ]
        )

    async def extract_fields_from_utterance(
        self,
        user_utterance: str,
        target_field_type: str,
        target_field_label: str,
        options: Optional[List[str]] = None,
        language: str = "en-IN"
    ) -> ExtractFieldsResponse:
        val = user_utterance.strip()
        
        # Date parsing
        if target_field_type == "date" or "birth" in target_field_label.lower():
            val = user_utterance.replace("th", "").replace("st", "").replace("nd", "").replace("rd", "")
            
        # Select matching
        if options and len(options) > 0:
            for opt in options:
                if opt.lower() in user_utterance.lower() or user_utterance.lower() in opt.lower():
                    val = opt
                    break

        # Radio matching
        if target_field_type == "radio":
            lower = user_utterance.lower()
            if "female" in lower or "ಮಹಿಳೆ" in lower:
                val = "female"
            elif "male" in lower or "ಪುರುಷ" in lower:
                val = "male"
            elif "other" in lower or "ಇತರೆ" in lower:
                val = "other"

        # Boolean / Checkbox matching
        if target_field_type == "checkbox":
            val = any(k in user_utterance.lower() for k in ["yes", "agree", "accept", "check", "ok", "ಹೌದು", "ಒಪ್ಪುತ್ತೇನೆ"])

        return ExtractFieldsResponse(
            extractedValue=val,
            confidence=0.95,
            formattedSpeechConfirmation=f"{target_field_label} set to {val}.",
            formattedSpeechConfirmationKannada=f"{target_field_label} ಅನ್ನು {val} ಎಂದು ನಮೂದಿಸಲಾಗಿದೆ."
        )

ai_service = AIService()
