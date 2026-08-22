from typing import Optional, List, Dict, Any
from pydantic import BaseModel
from fastapi import APIRouter
from app.schemas.schemas import (
    UnderstandIntentRequest, UnderstandIntentResponse,
    CreateTaskPlanRequest, CreateTaskPlanResponse,
    ExplainContentRequest, ExplainContentResponse,
    ExtractFieldsRequest, ExtractFieldsResponse,
    ExtractDocumentFieldsRequest, ExtractDocumentFieldsResponse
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
    Chat endpoint powered directly by Google Gemini 1.5 Flash.
    Answers user questions with real-time AI reasoning.
    """
    try:
        res = await ai_service.chat_completion(
            message=req.message,
            language=req.page_context.get('language', 'en-IN') if req.page_context else 'en-IN',
            page_context=req.page_context
        )
        return ChatResponse(
            mode=res.get('mode', 'faq'),
            response=res.get('response', ''),
            actions=res.get('actions', []),
            spoken_response=res.get('spoken_response', '')
        )
    except Exception as exc:
        return ChatResponse(
            mode='faq',
            response="I'm here to help you navigate and fill out any government or digital form.",
            actions=[],
            spoken_response="I'm here to help you navigate and fill out any government or digital form."
        )


@router.post("/ocr", response_model=ExtractDocumentFieldsResponse)
async def ocr_document(req: ExtractDocumentFieldsRequest):
    """
    Uses Gemini 1.5 Flash Vision Multimodal OCR to parse uploaded document photos.
    """
    res = await ai_service.ocr_extract_document(req.image_base64, req.id_type_hint)
    return ExtractDocumentFieldsResponse(**res)

@router.post("/voice-form-fill")
async def voice_form_fill(payload: Dict[str, Any]):
    """
    Voice Form Auto-Fill endpoint for Google Forms & Citizen Portals.
    Maps citizen speech (English/Kannada) to active DOM input fields using Gemini.
    """
    transcript = (
        payload.get("speech_transcript") or 
        payload.get("user_utterance") or 
        payload.get("transcript") or 
        payload.get("text") or 
        ""
    )
    dom_fields = (
        payload.get("dom_fields") or 
        (payload.get("page_context", {}).get("fields") if isinstance(payload.get("page_context"), dict) else None) or 
        payload.get("fields") or 
        []
    )
    language = (
        payload.get("language") or 
        (payload.get("page_context", {}).get("language") if isinstance(payload.get("page_context"), dict) else None) or 
        "en-IN"
    )
    
    result = await ai_service.voice_form_fill(transcript, dom_fields, language)
    return result


@router.post("/translate-batch")
async def translate_batch(payload: Dict[str, Any]):
    """
    Translates a list of webpage text snippets into target language (e.g. 'kn' for Kannada, 'en' for English).
    """
    texts = payload.get("texts", [])
    target_language = payload.get("target_language", "kn")
    
    translations = await ai_service.translate_batch(texts, target_language)
    return {"translations": translations}




