import re
from datetime import datetime, timezone
from typing import List, Dict, Any, Tuple
from app.schemas.schemas import (
    PageAnalysisRequest, PageAnalysisResponse,
    AnalyzedElementSchema, PageHeadingSchema, SecurityAlertSchema
)

def detect_security_flags(elements: List[AnalyzedElementSchema], page_title: str, url: str) -> List[SecurityAlertSchema]:
    """
    Detects CAPTCHA, OTP, payment gateways, and authentication hurdles.
    Relay policy: Never bypass; pause and inform the user.
    """
    alerts = []
    text_corpus = f"{page_title} {url}".lower()
    
    for el in elements:
        label = (el.label or "").lower()
        name = (el.name or "").lower()
        orig_id = (el.originalId or "").lower()
        tag = (el.tagName or "").lower()
        combined = f"{label} {name} {orig_id} {el.placeholder or ''}".lower()
        
        # CAPTCHA detection
        if any(c in combined for c in ["captcha", "recaptcha", "hcaptcha", "turnstile", "math problem", "enter characters"]):
            alerts.append(SecurityAlertSchema(
                type="captcha",
                detected=True,
                message="Security CAPTCHA verification detected. Relay cannot bypass CAPTCHA. Please complete it manually.",
                elementId=el.id
            ))
            el.isSecuritySensitive = True

        # OTP detection
        if any(o in combined for o in ["otp", "one time password", "verification code", "sms code", "security code"]):
            alerts.append(SecurityAlertSchema(
                type="otp",
                detected=True,
                message="OTP verification required. Please check your registered mobile/email and enter the code.",
                elementId=el.id
            ))
            el.isSecuritySensitive = True

        # Password / Pin
        if el.type in ["password"] or "mpin" in combined or "passcode" in combined:
            el.isSecuritySensitive = True

        # Payment
        if any(p in combined for p in ["card number", "cvv", "upi id", "net banking password", "payment amount"]):
            alerts.append(SecurityAlertSchema(
                type="payment",
                detected=True,
                message="Payment gateway field detected. For your security, Relay will require explicit confirmation before payment steps.",
                elementId=el.id
            ))
            el.isSecuritySensitive = True

    return alerts

def determine_page_purpose(title: str, headings: List[PageHeadingSchema], elements: List[AnalyzedElementSchema], url: str) -> Tuple[str, str, str, str]:
    """
    Returns (page_purpose, summary_en, simplified_en, summary_kn)
    """
    title_lower = title.lower()
    headings_text = " ".join([h.text for h in headings]).lower()
    form_elements = [el for el in elements if el.type not in ['heading', 'paragraph', 'link', 'unknown']]
    
    # Check for Indian Citizen Services
    if any(k in title_lower or k in headings_text for k in ["income certificate", "caste certificate", "revenue", "tahasildar"]):
        purpose = "Income / Caste Certificate Application"
        summary_en = f"This is an official application portal for requesting an Income or Revenue Certificate. I identified {len(form_elements)} form fields."
        simplified_en = "Use this form to apply for your official income certificate issued by the Revenue Department."
        summary_kn = f"ಇದು ಆದಾಯ ಪ್ರಮಾಣಪತ್ರಕ್ಕಾಗಿ ಅರ್ಜಿ ಸಲ್ಲಿಸುವ ಅಧಿಕೃತ ಪೋರ್ಟಲ್ ಆಗಿದೆ. ನಾನು {len(form_elements)} ನಮೂನೆ ಕ್ಷೇತ್ರಗಳನ್ನು ಗುರುತಿಸಿದ್ದೇನೆ."
    elif any(k in title_lower or k in headings_text for k in ["residence", "domicile", "resident"]):
        purpose = "Domicile / Residence Certificate Application"
        summary_en = f"This portal allows citizens to apply for a Domicile or Residence Certificate. I identified {len(form_elements)} form fields."
        simplified_en = "This form proves you are a legal resident of this state. Fill your personal and address details."
        summary_kn = f"ಇದು ವಾಸಸ್ಥಳ ಪ್ರಮಾಣಪತ್ರಕ್ಕಾಗಿ ಅರ್ಜಿ ಸಲ್ಲಿಸುವ ನಮೂನೆಯಾಗಿದೆ. ನಾನು {len(form_elements)} ಕ್ಷೇತ್ರಗಳನ್ನು ಗುರುತಿಸಿದ್ದೇನೆ."
    elif any(k in title_lower or k in headings_text for k in ["health scheme", "ayushman", "arogya", "insurance"]):
        purpose = "Health Scheme Registration"
        summary_en = f"Government Health Protection Scheme Registration Portal. I found {len(form_elements)} interactive fields."
        simplified_en = "Register yourself and your family for government health insurance and hospital benefits."
        summary_kn = f"ಸರ್ಕಾರಿ ಆರೋಗ್ಯ ಯೋಜನೆ ನೋಂದಣಿ ಪೋರ್ಟಲ್. ನಾನು {len(form_elements)} ಕ್ಷೇತ್ರಗಳನ್ನು ಕಂಡುಕೊಂಡಿದ್ದೇನೆ."
    elif len(form_elements) > 0:
        purpose = "Online Application / Service Form"
        summary_en = f"This page contains an interactive form with {len(form_elements)} input fields ({sum(1 for el in form_elements if el.required)} required)."
        simplified_en = f"An online form titled '{title}'. You can fill this form using voice guidance."
        summary_kn = f"ಈ ಪುಟದಲ್ಲಿ {len(form_elements)} ನಮೂನೆ ಕ್ಷೇತ್ರಗಳಿರುವ ಫಾರ್ಮ್ ಇದೆ. ನೀವು ಧ್ವನಿಯ ಮೂಲಕ ಇದನ್ನು ಭರ್ತಿ ಮಾಡಬಹುದು."
    else:
        purpose = "Informational Service Portal"
        summary_en = f"Informational page titled '{title}' with {len(headings)} sections."
        simplified_en = f"A webpage providing information on citizen services and guidelines."
        summary_kn = f"ಮಾಹಿತಿ ನೀಡುವ ವೆಬ್‌ಪುಟ: '{title}'."
        
    return purpose, summary_en, simplified_en, summary_kn

def extract_instructions(raw_text: str = None) -> List[str]:
    instructions = [
        "Ensure all required fields marked with an asterisk (*) are accurately filled.",
        "Provide a valid 10-digit mobile number for SMS application status updates.",
        "Keep your supporting documents ready for verification if requested."
    ]
    return instructions

def analyze_webpage_structure(request: PageAnalysisRequest) -> PageAnalysisResponse:
    security_alerts = detect_security_flags(request.elements, request.pageTitle, request.url)
    purpose, summary_en, simplified_en, summary_kn = determine_page_purpose(
        request.pageTitle, request.headings, request.elements, request.url
    )
    
    interactive_elements = [el for el in request.elements if el.type not in ['heading', 'paragraph', 'link', 'unknown']]
    required_count = sum(1 for el in request.elements if el.required)
    instructions = extract_instructions(request.rawTextExcerpt)

    return PageAnalysisResponse(
        url=request.url,
        pageTitle=request.pageTitle,
        pagePurpose=purpose,
        summary=summary_en,
        simplifiedSummary=simplified_en,
        kannadaSummary=summary_kn,
        headings=request.headings,
        elements=request.elements,
        interactiveCount=len(interactive_elements),
        requiredFieldsCount=required_count,
        securityAlerts=security_alerts,
        instructions=instructions,
        timestamp=datetime.now(timezone.utc).isoformat()
    )
