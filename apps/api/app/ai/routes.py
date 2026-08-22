from typing import Optional, List, Dict, Any
from pydantic import BaseModel
from fastapi import APIRouter
from app.schemas.schemas import (
    UnderstandIntentRequest, UnderstandIntentResponse,
    CreateTaskPlanRequest, CreateTaskPlanResponse,
    ExplainContentRequest, ExplainContentResponse,
    ExtractFieldsRequest, ExtractFieldsResponse
)
from app.ai.gemini_service import ai_service
from app.ai.groq_service import handle_chat_request, GroqServiceError


class ChatRequest(BaseModel):
    message: str
    session_id: Optional[str] = None
    page_context: Optional[Dict[str, Any]] = None
    dom_schema: Optional[List[Dict[str, Any]]] = None
    known_values: Optional[Dict[str, Any]] = None


class ChatResponse(BaseModel):
    mode: str           # 'faq' | 'fill'
    response: str
    actions: List[Dict[str, Any]] = []
    spoken_response: str = ''

router = APIRouter(prefix="/ai", tags=["AI & Intent Understanding"])

@router.post("/understand-intent", response_model=UnderstandIntentResponse)
async def understand_intent(req: UnderstandIntentRequest):
    """
    Parses user voice/text utterances and maps to structured system actions.
    """
    return await ai_service.understand_intent(req.transcript, req.language, req.pageContext)

@router.post("/create-task", response_model=CreateTaskPlanResponse)
async def create_task(req: CreateTaskPlanRequest):
    """
    Generates step-by-step task plan with field assignments from saved profile and voice questions.
    """
    return await ai_service.create_task_plan(
        goal=req.goal,
        url=req.url,
        elements=req.elements,
        profile_data=req.profileData,
        language=req.language
    )

@router.post("/extract-fields", response_model=ExtractFieldsResponse)
async def extract_fields(req: ExtractFieldsRequest):
    """
    Extracts structured values from conversational voice responses.
    """
    return await ai_service.extract_fields_from_utterance(
        user_utterance=req.userUtterance,
        target_field_type=req.targetFieldType,
        target_field_label=req.targetFieldLabel,
        options=req.options,
        language=req.language
    )

@router.post("/explain", response_model=ExplainContentResponse)
async def explain_content(req: ExplainContentRequest):
    """
    Explains complex bureaucratic text in simple plain language or Kannada.
    """
    return await ai_service.explain_content(req.content, req.context, req.language)

@router.post("/simplify", response_model=ExplainContentResponse)
async def simplify_content(req: ExplainContentRequest):
    """
    Simplifies difficult webpage sections for low-literacy or cognitive accessibility.
    """
    return await ai_service.simplify_content(req.content, req.context, req.language)


@router.post("/chat", response_model=ChatResponse)
async def chat(req: ChatRequest):
    """
    Dual-mode chat endpoint used by DualAssistantWidget chat panel.
    Routes to Groq (Llama 3.3 70B). Returns either:
      mode='faq'  — general answer about the page
      mode='fill' — structured DOM form-fill actions
    """
    try:
        result = await handle_chat_request(
            message=req.message,
            session_id=req.session_id,
            page_context=req.page_context,
            dom_schema=req.dom_schema or [],
            known_values=req.known_values,
        )
        return ChatResponse(
            mode=result.get('mode', 'faq'),
            response=result.get('response', ''),
            actions=result.get('actions', []),
            spoken_response=result.get('spoken_response', ''),
        )
    except GroqServiceError as exc:
        return ChatResponse(
            mode='faq',
            response=f'AI service error: {exc}',
            actions=[],
            spoken_response='',
        )
