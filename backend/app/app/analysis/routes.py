from fastapi import APIRouter
from app.schemas.schemas import PageAnalysisRequest, PageAnalysisResponse
from app.analysis.page_analyzer import analyze_webpage_structure

router = APIRouter(prefix="/analysis", tags=["Page & Form Analysis"])

@router.post("/page", response_model=PageAnalysisResponse)
async def analyze_page(request: PageAnalysisRequest):
    """
    Analyzes structured DOM representation sent from extension/client.
    Identifies fields, requirements, purpose, and security barriers.
    """
    return analyze_webpage_structure(request)

@router.post("/form", response_model=PageAnalysisResponse)
async def analyze_form(request: PageAnalysisRequest):
    """
    Dedicated endpoint for deep form field inspection and validation rules.
    """
    return analyze_webpage_structure(request)
