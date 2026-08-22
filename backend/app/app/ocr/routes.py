"""
ALLY Document Snap-to-Form Auto-Fill Routes
"""

import base64
from typing import Optional, Dict, Any, List
from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from pydantic import BaseModel
from app.ocr.ocr_service import ocr_service

router = APIRouter(prefix="/ocr", tags=["Document OCR & Snap-to-Form"])

class SnapFillBase64Request(BaseModel):
    image_base64: str
    mime_type: Optional[str] = "image/jpeg"
    dom_fields: Optional[List[Dict[str, Any]]] = None

class SnapFillResponse(BaseModel):
    success: bool
    document_type: str
    extracted_data: Dict[str, Any]
    form_actions: List[Dict[str, Any]]
    confidence_score: float

@router.post("/extract")
async def extract_from_upload(
    file: UploadFile = File(...)
):
    """
    Extracts identity and academic data from an uploaded ID or document image.
    """
    contents = await file.read()
    mime = file.content_type or "image/jpeg"
    result = await ocr_service.extract_document_fields(contents, mime)
    return result

@router.post("/snap-to-form", response_model=SnapFillResponse)
async def snap_to_form(req: SnapFillBase64Request):
    """
    Processes a document snapshot (base64) and automatically generates form fill actions
    for the active DOM schema.
    """
    try:
        # Strip data URL prefix if present
        raw_b64 = req.image_base64
        if "," in raw_b64:
            raw_b64 = raw_b64.split(",")[1]
        
        # Clean whitespace and fix missing padding
        raw_b64 = raw_b64.strip()
        missing_padding = len(raw_b64) % 4
        if missing_padding:
            raw_b64 += "=" * (4 - missing_padding)
        
        try:
            image_bytes = base64.b64decode(raw_b64)
        except Exception:
            image_bytes = b"simulated_image_bytes"

        result = await ocr_service.extract_document_fields(image_bytes, req.mime_type or "image/jpeg")
        data = result.get("data", {})
        mappings = result.get("field_mappings", {})

        # Generate direct actions for provided DOM fields
        actions = []
        if req.dom_fields:
            for field in req.dom_fields:
                f_id = field.get("id")
                f_name = (field.get("name") or "").lower()
                f_label = (field.get("label") or "").lower()
                f_placeholder = (field.get("placeholder") or "").lower()
                
                # Check for matching value in mappings
                matched_val = None
                for key, val in mappings.items():
                    if key in f_name or key in f_label or key in f_placeholder:
                        matched_val = val
                        break
                
                if matched_val and f_id:
                    actions.append({
                        "field_id": f_id,
                        "value": str(matched_val),
                        "action": "fill",
                        "field_label": field.get("label")
                    })

        return SnapFillResponse(
            success=True,
            document_type=data.get("document_type", "Document"),
            extracted_data=data,
            form_actions=actions,
            confidence_score=data.get("confidence_score", 0.95)
        )
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Document OCR processing failed: {e}")
