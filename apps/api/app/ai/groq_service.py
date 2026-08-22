"""
ALLY Groq Reasoning Engine — Dual-Mode (Voice Form-Fill + Chat FAQ)
────────────────────────────────────────────────────────────────────
Model: llama-3.3-70b-versatile

Two callable modes, one shared LLM:

  extract()   — Voice/Chat form-filling: maps utterances → DOM field actions
  chat_faq()  — Chat FAQ: answers free-form questions about the current page
               Returns a plain text spoken/displayed response.

Both routes apply:
  • Field-id hallucination guard (drops actions whose field_id isn't in schema)
  • Date format guard (drops non-YYYY-MM-DD values for date-type fields)
  • Response format: json_object for extract(), plain text for chat_faq()
"""

import json
import logging
import os
import re
from typing import Any

logger = logging.getLogger(__name__)

# ─────────────────────────────────────────────────────────────────────────────
# System Prompts
# ─────────────────────────────────────────────────────────────────────────────

_FORM_FILL_SYSTEM = """You are Relay's form-filling reasoning engine. You receive:
1. A user's spoken or typed utterance.
2. The live DOM schema: a list of fields with id, label, input_type, current_value, is_filled.
3. Already-known session values (fields confirmed earlier in this session).

Rules:
- Extract every relevant entity from the utterance, even if multiple values arrive in one sentence.
- Map each entity to the single best-matching field id by comparing meaning to the label — not by string similarity alone.
- Silently discard any spoken information that does not correspond to any field in the schema.
- Never overwrite a field where is_filled is true unless the utterance explicitly corrects it (e.g. "actually my name is..." or "change city to...").
- For any field with input_type "date", normalize to strict YYYY-MM-DD. If the year is missing, ask a clarifying question instead of guessing.
- If required information is ambiguous, surface it in "clarification_needed" instead of "actions".
- "spoken_response" must be ≤2 sentences, natural spoken style, no field IDs, no technical jargon.

Respond ONLY with valid JSON — no prose, no markdown fences:
{
  "actions": [ { "field_id": string, "value": string, "action": "fill" } ],
  "clarification_needed": string | null,
  "spoken_response": string
}"""

_CHAT_FAQ_SYSTEM = """You are ALLY, a friendly AI accessibility assistant embedded in a website.
The user is typing a question about the current page or asking for help.

You have two capabilities:
1. Form-filling commands — if the user says something like "fill my name as Rahul", treat it as a form-fill request.
   In this case, respond with ONLY the JSON form-fill format: {"mode":"fill","actions":[...],"spoken_response":"..."}

2. FAQ / General help — if the user is asking a question about the website, a form, or needs guidance,
   answer clearly and helpfully in plain English (or the user's language).
   In this case, respond with ONLY: {"mode":"faq","response":"<your helpful answer>"}

Context about the current page will be provided.
Keep answers concise (3–5 sentences max), friendly, and jargon-free.
Never make up form field values — only fill fields when the user explicitly provides a value."""

DATE_RE = re.compile(r"^\d{4}-\d{2}-\d{2}$")


# ─────────────────────────────────────────────────────────────────────────────
# Error type
# ─────────────────────────────────────────────────────────────────────────────

class GroqServiceError(Exception):
    pass


# ─────────────────────────────────────────────────────────────────────────────
# Shared client factory
# ─────────────────────────────────────────────────────────────────────────────

def _get_client():
    api_key = os.getenv("GROQ_API_KEY", "")
    if not api_key:
        raise GroqServiceError("GROQ_API_KEY is not set in the environment")
    try:
        from groq import AsyncGroq  # type: ignore
    except ImportError:
        raise GroqServiceError("groq package is not installed — run: pip install groq")
    return AsyncGroq(api_key=api_key), os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile")


# ─────────────────────────────────────────────────────────────────────────────
# Guard helpers
# ─────────────────────────────────────────────────────────────────────────────

def _validate_actions(actions: list, dom_schema: list) -> list:
    """Drop hallucinated field_ids and malformed date values."""
    valid_ids = {f.get("id") for f in dom_schema}
    type_map: dict[str, str] = {
        f.get("id", ""): (f.get("input_type") or f.get("type") or "text")
        for f in dom_schema
    }
    out = []
    for a in actions:
        fid = a.get("field_id", "")
        val = str(a.get("value", ""))
        if fid not in valid_ids:
            logger.warning("Hallucinated field_id=%r dropped", fid)
            continue
        if type_map.get(fid) == "date" and not DATE_RE.match(val):
            logger.warning("Non-ISO date value=%r for field=%r dropped", val, fid)
            continue
        out.append(a)
    return out


# ─────────────────────────────────────────────────────────────────────────────
# Public API — VOICE / FORM-FILL MODE
# ─────────────────────────────────────────────────────────────────────────────

async def extract(
    utterance: str,
    dom_schema: list[dict],
    known_values: dict,
) -> dict:
    """
    Extract form-fill actions from a spoken/typed utterance.

    Returns
    -------
    {
        "actions": [...],
        "clarification_needed": str | None,
        "spoken_response": str
    }
    """
    client, model = _get_client()

    user_payload = json.dumps(
        {
            "utterance": utterance,
            "dom_schema": dom_schema,
            "known_values": known_values,
        },
        ensure_ascii=False,
    )

    try:
        resp = await client.chat.completions.create(
            model=model,
            messages=[
                {"role": "system", "content": _FORM_FILL_SYSTEM},
                {"role": "user", "content": user_payload},
            ],
            temperature=0.1,
            response_format={"type": "json_object"},
        )
    except Exception as exc:
        raise GroqServiceError(f"Groq API call failed: {exc}") from exc

    raw = resp.choices[0].message.content
    try:
        result: dict[str, Any] = json.loads(raw)
    except json.JSONDecodeError as exc:
        raise GroqServiceError(f"Non-JSON Groq response: {raw[:200]}") from exc

    return {
        "actions": _validate_actions(result.get("actions", []), dom_schema),
        "clarification_needed": result.get("clarification_needed"),
        "spoken_response": result.get("spoken_response", "Got it."),
    }


# ─────────────────────────────────────────────────────────────────────────────
# Public API — CHAT / FAQ MODE
# ─────────────────────────────────────────────────────────────────────────────

async def chat_faq(
    message: str,
    page_context: dict | None = None,
    dom_schema: list[dict] | None = None,
    known_values: dict | None = None,
) -> dict:
    """
    Handle a typed chat message from the DualAssistantWidget chat panel.

    The LLM decides whether to return a FAQ answer or a form-fill action set.

    Returns
    -------
    {
        "mode":     "faq" | "fill",
        "response": str,               # FAQ answer (mode=="faq")
        "actions":  [...],             # fill actions (mode=="fill")
        "spoken_response": str
    }
    """
    client, model = _get_client()

    context_block = ""
    if page_context:
        context_block += f"\nCURRENT PAGE: {page_context.get('title', 'Unknown')} — {page_context.get('url', '')}"
    if dom_schema:
        # Send a compact summary — field labels only to reduce token count
        labels = [f.get("label") or f.get("id") for f in dom_schema]
        context_block += f"\nFORM FIELDS VISIBLE: {', '.join(str(l) for l in labels[:20])}"

    user_payload = json.dumps(
        {
            "message": message,
            "known_values": known_values or {},
            "context": context_block.strip(),
        },
        ensure_ascii=False,
    )

    try:
        resp = await client.chat.completions.create(
            model=model,
            messages=[
                {"role": "system", "content": _CHAT_FAQ_SYSTEM},
                {"role": "user", "content": user_payload},
            ],
            temperature=0.3,
            response_format={"type": "json_object"},
        )
    except Exception as exc:
        raise GroqServiceError(f"Groq chat API call failed: {exc}") from exc

    raw = resp.choices[0].message.content
    try:
        result: dict[str, Any] = json.loads(raw)
    except json.JSONDecodeError as exc:
        # Return raw text as FAQ response gracefully
        return {"mode": "faq", "response": raw, "actions": [], "spoken_response": raw}

    mode = result.get("mode", "faq")

    if mode == "fill":
        schema = dom_schema or []
        return {
            "mode": "fill",
            "actions": _validate_actions(result.get("actions", []), schema),
            "response": result.get("spoken_response", ""),
            "spoken_response": result.get("spoken_response", ""),
        }
    else:
        answer = result.get("response", result.get("spoken_response", "I'm not sure, could you rephrase?"))
        return {
            "mode": "faq",
            "response": answer,
            "actions": [],
            "spoken_response": answer,
        }


# ─────────────────────────────────────────────────────────────────────────────
# REST endpoint helper — called from apps/api/app/ai/routes.py
# ─────────────────────────────────────────────────────────────────────────────

async def handle_chat_request(
    message: str,
    session_id: str | None = None,
    page_context: dict | None = None,
    dom_schema: list | None = None,
    known_values: dict | None = None,
) -> dict:
    """
    Entry point used by the /ai/chat REST route.
    Wraps chat_faq() with session-aware known_values lookup.
    """
    from app.core.database import get_session_state

    if session_id and known_values is None:
        state = get_session_state(session_id)
        known_values = state["extracted_memory"] if state else {}

    return await chat_faq(
        message=message,
        page_context=page_context,
        dom_schema=dom_schema or [],
        known_values=known_values or {},
    )


# ─────────────────────────────────────────────────────────────────────────────
# Legacy shim — keeps old callers that use groq_service.extract_form_fields()
# ─────────────────────────────────────────────────────────────────────────────

class _LegacyGroqService:
    async def extract_form_fields(
        self,
        transcript: str,
        form_schema: list,
        existing_memory: dict,
    ) -> dict:
        try:
            result = await extract(
                utterance=transcript,
                dom_schema=form_schema,
                known_values=existing_memory,
            )
            return {
                "actions": [
                    {"type": "FILL", "targetId": a["field_id"], "value": a["value"]}
                    for a in result["actions"]
                ],
                "memory": {
                    **existing_memory,
                    **{a["field_id"]: a["value"] for a in result["actions"]},
                },
                "spokenResponse": result["spoken_response"],
            }
        except GroqServiceError as exc:
            return {
                "actions": [],
                "memory": existing_memory,
                "spokenResponse": f"Error: {exc}",
            }


groq_service = _LegacyGroqService()
