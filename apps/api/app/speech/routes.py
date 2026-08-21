from fastapi import APIRouter
from pydantic import BaseModel
from typing import Optional, Dict, Any

router = APIRouter(prefix="/speech", tags=["Speech & Language Normalization"])

class SpeechProcessRequest(BaseModel):
    transcript: str
    language: str = "en-IN"
    context: Optional[Dict[str, Any]] = None

class SpeechProcessResponse(BaseModel):
    normalizedText: str
    detectedLanguage: str
    isCommand: bool
    commandType: Optional[str] = None
    parameters: Dict[str, Any] = {}

@router.post("/process", response_model=SpeechProcessResponse)
async def process_speech(req: SpeechProcessRequest):
    raw = req.transcript.strip()
    raw_lower = raw.lower()
    
    # Check Kannada voice commands
    if any(k in raw_lower for k in ["ಫಾರ್ಮ್", "ಭರ್ತಿ", "ತುಂಬಿಸಿ", "form", "fill"]):
        return SpeechProcessResponse(
            normalizedText=raw,
            detectedLanguage=req.language,
            isCommand=True,
            commandType="fill_form"
        )
    elif any(k in raw_lower for k in ["ಓದಿ", "ಪುಟ", "read", "page"]):
        return SpeechProcessResponse(
            normalizedText=raw,
            detectedLanguage=req.language,
            isCommand=True,
            commandType="read_page"
        )
    elif any(k in raw_lower for k in ["ಸಲ್ಲಿಸಿ", "ಹೌದು", "submit", "yes"]):
        return SpeechProcessResponse(
            normalizedText=raw,
            detectedLanguage=req.language,
            isCommand=True,
            commandType="submit"
        )
    elif any(k in raw_lower for k in ["ನಿಲ್ಲಿಸಿ", "ಬೇಡ", "stop", "cancel"]):
        return SpeechProcessResponse(
            normalizedText=raw,
            detectedLanguage=req.language,
            isCommand=True,
            commandType="cancel"
        )
    
    return SpeechProcessResponse(
        normalizedText=raw,
        detectedLanguage=req.language,
        isCommand=False
    )
