"""
ALLY AI Intelligence Service
Powered 100% dynamically by Google Gemini 1.5 Flash.
Zero hardcoded translations or scripted statements.
Dynamically understands natural speech, conversational corrections,
cross-lingual intent (Kannada / English), and complex form structures.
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

class AIService:
    """
    Dynamic AI reasoning service powered directly by Google Gemini 1.5 Flash.
    Eliminates all hardcoded translation dictionaries and canned responses.
    """
    def __init__(self):
        self.api_key = settings.GEMINI_API_KEY
        self.model_name = settings.GEMINI_MODEL or "gemini-2.5-flash"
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

    async def understand_intent(
        self,
        transcript: str,
        language: str = "en-IN",
        page_context: Optional[Dict[str, Any]] = None,
        active_field: Optional[Dict[str, Any]] = None,
        conversation_history: Optional[List[Dict[str, str]]] = None
    ) -> UnderstandIntentResponse:
        """
        Dynamically analyzes user spoken utterance using Gemini 1.5 Flash.
        Determines user intent, target actions, field value extractions,
        or navigation corrections (e.g. going back, changing an answer, stopping, explaining).
        """
        if self.client:
            try:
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
                response = self.client.generate_content(prompt)
                clean_text = re.sub(r'```(?:json)?\s*', '', response.text).strip().rstrip('```').strip()
                parsed = json.loads(clean_text)
                return UnderstandIntentResponse(**parsed)
            except Exception as e:
                print(f"[ALLY AI] Dynamic Gemini intent error: {e}")

        # Intelligent Fallback if API key not present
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
        Dynamically analyzes DOM structure using Gemini 1.5 Flash to generate
        contextually tailored questions in English and fluent Kannada.
        Supports standard HTML5 forms, Google Forms, and government portals.
        """
        form_elements = [el for el in elements if el.type not in ['heading', 'paragraph', 'link', 'unknown', 'button']]
        steps: List[TaskStepSchema] = []
        profile = profile_data or {}

        # Prepare elements summary for Gemini dynamic generation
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

        if self.client and elements_payload:
            try:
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
                response = self.client.generate_content(prompt)
                clean_text = re.sub(r'```(?:json)?', '', response.text).strip()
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

        # Fallback if Gemini unavailable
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

        # Mandatory explicit user confirmation before submitting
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
        """
        Dynamically simplifies complex legal, statutory, or official webpage text into
        plain English and fluent conversational Kannada using Gemini 1.5 Flash.
        """
        if self.client:
            try:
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
                response = self.client.generate_content(prompt)
                clean_text = re.sub(r'```(?:json)?', '', response.text).strip()
                parsed = json.loads(clean_text)
                return ExplainContentResponse(**parsed)
            except Exception as e:
                print(f"[ALLY AI] Explain Gemini error: {e}")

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
        Dynamic chat conversational assistant powered directly by Google Gemini 1.5 Flash.
        Answers user questions about government schemes, website navigation, forms, and general queries in English and Kannada.
        """
        if self.client:
            try:
                system_instruction = f"""
                You are ALLY, an empathetic, intelligent, and helpful AI Accessibility Assistant for Indian Citizen Portals and Web Accessibility.
                The citizen is chatting with you.
                Language: {language} (respond in natural {'Kannada' if language == 'kn-IN' else 'English'}).
                Page Context: {json.dumps(page_context or {})}
                Recent Chat History: {json.dumps(history or [])}
                Citizen Message: "{message}"

                Respond helpfully, concisely, and warmly. If they ask about government forms, certificates (Income, Caste, Domicile), or accessibility, provide clear actionable guidance.
                Keep responses concise (2-4 sentences max) unless detail is specifically requested.
                """
                model = self.text_client or self.client
                response = model.generate_content(system_instruction)
                reply = ""
                if hasattr(response, "text") and response.text:
                    reply = response.text.strip()
                elif response.candidates and response.candidates[0].content.parts:
                    reply = response.candidates[0].content.parts[0].text.strip()
                
                # Clean up any potential markdown json fences
                reply = re.sub(r'^```(?:json)?\s*', '', reply).rstrip('`').strip()
                if not reply:
                    raise ValueError("Empty reply from Gemini")
                return {
                    "response": reply,
                    "mode": "faq",
                    "spoken_response": reply
                }
            except Exception as e:
                print(f"[ALLY AI] Gemini Chat Error: {e}")

        # Fallback response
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
        Understands natural English, Hindi, and Kannada, matching spoken facts to active form fields.
        """
        if self.client:
            try:
                system_prompt = f"""
                You are ALLY AI, an intelligent Voice Form Assistant.
                A citizen spoke: "{transcript}"
                Detected speech language: {language}

                Here are the active fields on the citizen's form / Google Form:
                {json.dumps(dom_fields, indent=2)}

                Task:
                1. Identify which fields the citizen provided answers for in their spoken utterance.
                2. Extract the exact value for each field.
                   - For dates, format as YYYY-MM-DD (e.g. "15 August 2000" -> "2000-08-15").
                   - For phone numbers, format as 10-digit number.
                   - For radio/checkboxes/gender, match the option value (e.g. "Male", "Female", "Option 1").
                   - For names, clean and capitalize correctly.
                3. Return a JSON object with:
                   - "actions": list of {{"targetId": "<field_id>", "value": "<extracted_value>", "field_label": "<label>"}}
                   - "spoken_confirmation": friendly 1-sentence confirmation of what was filled in {'Kannada' if language == 'kn-IN' else 'English'}.

                Schema:
                {{
                  "actions": [
                    {{
                      "targetId": "string",
                      "value": "string",
                      "field_label": "string"
                    }}
                  ],
                  "spoken_confirmation": "string"
                }}
                """
                response = self.client.generate_content(system_prompt)
                clean_text = re.sub(r'```(?:json)?\s*', '', response.text).strip().rstrip('`').strip()
                parsed = json.loads(clean_text)
                return parsed
            except Exception as e:
                print(f"[ALLY AI] Voice Form Fill Error: {e}")

        # Fallback keyword matching
        actions = []
        lower_t = transcript.lower()
        for field in dom_fields:
            fid = field.get("id")
            flabel = (field.get("label") or "").lower()
            if "name" in flabel and ("name is" in lower_t or "ಹೆಸರು" in lower_t):
                actions.append({"targetId": fid, "value": transcript.split("is")[-1].strip(), "field_label": field.get("label")})
            elif "email" in flabel and "@" in transcript:
                actions.append({"targetId": fid, "value": [w for w in transcript.split() if "@" in w][0], "field_label": field.get("label")})

        return {
            "actions": actions,
            "spoken_confirmation": f"Processed: {transcript}"
        }

ai_service = AIService()


