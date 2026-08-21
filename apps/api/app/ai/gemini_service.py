"""
ALLY AI Intelligence Service
Handles conversational intent understanding, task plan generation,
Indian language transliterations (Kannada / English), and legal text simplification.
Integrates Google Gemini 1.5 Flash with fallback rule-based reasoning engines.
"""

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
    """
    Classifies a form field into standard semantic citizen categories (name, dob, phone, etc.)
    using label matching and HTML type heuristics.
    """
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
    """
    AI Reasoning service providing intent classification, task planning,
    and text simplification using Google Gemini with fallback offline logic.
    """
    def __init__(self):
        self.api_key = settings.GEMINI_API_KEY
        self.model_name = settings.GEMINI_MODEL
        self.client = None
        
        # Initialize Google Generative AI client if API key is provided
        if self.api_key:
            try:
                import google.generativeai as genai
                genai.configure(api_key=self.api_key)
                self.client = genai.GenerativeModel(self.model_name)
            except Exception as e:
                print(f"[ALLY AI] Gemini init warning: {e}. Falling back to rule-based engine.")

    async def understand_intent(self, transcript: str, language: str = "en-IN", page_context: Optional[Dict[str, Any]] = None) -> UnderstandIntentResponse:
        """
        Parses user spoken utterance to classify user intent (e.g. fill_form, read_page, explain_page, switch_language).
        """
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

        # 8. LLM evaluation if available
        if self.client:
            try:
                prompt = f"""
                You are ALLY AI Assistant for Indian Digital Services.
                Classify the user intent from this utterance: "{transcript}"
                Available intents: read_page, read_headings, fill_form, explain_page, simplify_text, switch_language, confirm_action, cancel_action, submit_form, field_answer.
                Return ONLY a JSON object:
                {{
                  "intent": "<intent_name>",
                  "targetAction": "<action>",
                  "confidence": 0.9,
                  "parameters": {{}},
                  "speechResponse": "<friendly spoken response in English>",
                  "speechResponseKannada": "<friendly spoken response in Kannada>"
                }}
                """
                response = self.client.generate_content(prompt)
                clean_text = re.sub(r'```(?:json)?', '', response.text).strip()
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
        Creates a sequential, accessible TaskPlan containing step-by-step guidance prompts,
        profile auto-fill mapping, dropdown option previews, and a mandatory confirmation barrier.
        """
        form_elements = [el for el in elements if el.type not in ['heading', 'paragraph', 'link', 'unknown', 'button']]
        
        steps: List[TaskStepSchema] = []
        profile = profile_data or {}
        step_idx = 1
        
        for el in form_elements:
            semantic_type = classify_field_semantic(el.label, el.name or "", el.placeholder or "", el.type)
            action_type = "fill_text"
            if el.type == "select":
                action_type = "select_option"
            elif el.type == "checkbox":
                action_type = "toggle_checkbox"
            elif el.type == "radio":
                action_type = "select_radio"
            
            # Match against citizen profile data locally
            profile_val = None
            if semantic_type == "full_name" and profile.get("fullName"):
                profile_val = profile.get("fullName")
            elif semantic_type == "dob" and profile.get("dob"):
                profile_val = profile.get("dob")
            elif semantic_type == "gender" and profile.get("gender"):
                profile_val = profile.get("gender")
            elif semantic_type == "phone" and profile.get("phoneNumber"):
                profile_val = profile.get("phoneNumber")
            elif semantic_type == "email" and profile.get("email"):
                profile_val = profile.get("email")
            elif semantic_type == "state" and profile.get("state"):
                profile_val = profile.get("state")
            elif semantic_type == "district" and profile.get("district"):
                profile_val = profile.get("district")
            elif semantic_type == "pincode" and profile.get("pinCode"):
                profile_val = profile.get("pinCode")
            elif semantic_type == "address" and profile.get("address"):
                profile_val = profile.get("address")

            # Extract options list for dropdowns and radio groups
            options_list = []
            if el.options:
                options_list = [opt.text for opt in el.options if opt.text and opt.value != ""]

            # Construct dynamic spoken prompts incorporating dropdown options and radio choices
            if el.type == "select":
                if options_list:
                    opt_preview = ", ".join(options_list[:4])
                    if len(options_list) > 4:
                        opt_preview += f", and {len(options_list) - 4} more"
                    q_en = f"Please choose your {el.label} from the options: {opt_preview}."
                    q_kn = f"ದಯವಿಟ್ಟು ನಿಮ್ಮ {el.label} ಆಯ್ಕೆ ಮಾಡಿ ({opt_preview})."
                else:
                    q_en = f"Please select your {el.label} from the dropdown list."
                    q_kn = f"ದಯವಿಟ್ಟು ನಿಮ್ಮ {el.label} ಅನ್ನು ಡ್ರಾಪ್‌ಡೌನ್‌ನಿಂದ ಆಯ್ಕೆ ಮಾಡಿ."
            elif el.type == "radio":
                if options_list:
                    opt_text = ", ".join(options_list)
                    q_en = f"What is your {el.label}: {opt_text}?"
                    q_kn = f"ದಯವಿಟ್ಟು ನಿಮ್ಮ {el.label} ಆಯ್ಕೆ ಮಾಡಿ: {opt_text}."
                else:
                    q_en = f"What is your {el.label}?"
                    q_kn = FIELD_PROMPTS_KN.get(semantic_type, f"ದಯವಿಟ್ಟು ನಿಮ್ಮ {el.label} ಅನ್ನು ತಿಳಿಸಿ.")
            elif el.type == "checkbox":
                q_en = f"Do you agree to the declaration: {el.label}?"
                q_kn = f"ದಯವಿಟ್ಟು ಈ ಘೋಷಣೆಯನ್ನು ಒಪ್ಪಿಕೊಳ್ಳಲು 'ಸರಿ' ಅಥವಾ 'ಒಪ್ಪುತ್ತೇನೆ' ಎಂದು ಹೇಳಿ."
            else:
                q_en = f"What is your {el.label}?"
                q_kn = FIELD_PROMPTS_KN.get(semantic_type, f"ದಯವಿಟ್ಟು ನಿಮ್ಮ {el.label} ಅನ್ನು ತಿಳಿಸಿ.")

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

        # Add mandatory final user confirmation step before submission
        submit_btn = next((el for el in elements if el.type in ['submit', 'button'] and any(k in (el.label or '').lower() for k in ['submit', 'apply', 'proceed', 'send'])), None)
        steps.append(TaskStepSchema(
            id=f"step-{step_idx}",
            stepNumber=step_idx,
            action="confirm_submit",
            elementId=submit_btn.id if submit_btn else None,
            elementLabel="Submit Application",
            questionPrompt="I have completed all form fields. Please review the details. Would you like me to submit the form?",
            kannadaPrompt="ನಾನು ಎಲ್ಲಾ ವಿವರಗಳನ್ನು ಭರ್ತಿ ಮಾಡಿದ್ದೇನೆ. ದಯವಿಟ್ಟು ಪರಿಶೀಲಿಸಿ. ನಾನು ಈ ಫಾರ್ಮ್ ಅನ್ನು ಸಲ್ಲಿಸಬೇಕೇ?",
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

        announcement_en = f"I've created a plan with {len(steps)} steps. {sum(1 for s in steps if s.value)} fields can be filled from your profile. Let's begin."
        announcement_kn = f"ನಾನು {len(steps)} ಹಂತಗಳ ಯೋಜನೆಯನ್ನು ರಚಿಸಿದ್ದೇನೆ. ಬನ್ನಿ ಆರಂಭಿಸೋಣ."

        return CreateTaskPlanResponse(
            taskPlan=task_plan,
            speechAnnouncement=announcement_en,
            speechAnnouncementKannada=announcement_kn
        )

    async def explain_content(self, content: str, context: Optional[str] = None, language: str = "en-IN") -> ExplainContentResponse:
        """
        Translates difficult legal and administrative statutory text into plain, friendly language in English or Kannada.
        """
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

    async def extract_fields_from_utterance(
        self,
        user_utterance: str,
        target_field_type: str,
        target_field_label: str,
        options: Optional[List[str]] = None,
        language: str = "en-IN"
    ) -> ExtractFieldsResponse:
        """
        Extracts and normalizes field values from spoken user utterances.
        """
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
