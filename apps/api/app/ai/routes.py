from fastapi import APIRouter
from app.schemas.schemas import (
    UnderstandIntentRequest, UnderstandIntentResponse,
    CreateTaskPlanRequest, CreateTaskPlanResponse,
    ExplainContentRequest, ExplainContentResponse,
    ExtractFieldsRequest, ExtractFieldsResponse
)
from app.ai.gemini_service import ai_service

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
