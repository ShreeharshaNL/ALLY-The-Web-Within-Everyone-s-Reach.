"""
Relay Groq Reasoning Engine
Model: llama-3.3-70b-versatile
Extracts ALL entities from one utterance against the full live DOM schema.
Returns: actions[], clarification_needed, spoken_response
"""

import os
import json
import re
import logging
from typing import Any

logger = logging.getLogger(__name__)

# ---------------------------------------------------------------------------
# System prompt — verbatim from §5 of the master prompt
# ---------------------------------------------------------------------------
SYSTEM_PROMPT = """You are Relay's form-filling reasoning engine. You receive:
1. A user's spoken utterance (already transcribed).
2. The live DOM schema: a list of fields with id, label, input_type, current_value, is_filled.
3. Already-known session values (fields filled earlier in this conversation).

Your job:
- Extract every relevant entity from the utterance, even if multiple values arrive in one sentence.
- Map each entity to the single best-matching field id by comparing meaning to the field's label — not by string similarity alone.
- Silently discard any spoken information that does not correspond to any field in the schema (e.g. unrelated commentary).
- Never overwrite a field where is_filled is true unless the utterance explicitly corrects that field (e.g. "actually my name is..." or "change my city to...").
- For any field with input_type "date", normalize the value to strict YYYY-MM-DD. If the year is missing, ask a clarifying question instead of guessing.
- If required information is ambiguous or missing for a field the user seems to be addressing, do not guess — surface it in "clarification_needed" instead of "actions".
- Produce a short, natural, spoken-style confirmation in "spoken_response" (max 2 sentences, no field IDs, no technical language).

Respond with ONLY valid JSON, no prose, no markdown fences, matching exactly:
{
  "actions": [ { "field_id": string, "value": string, "action": "fill" } ],
  "clarification_needed": string | null,
  "spoken_response": string
}"""

DATE_RE = re.compile(r"^\d{4}-\d{2}-\d{2}$")


class GroqServiceError(Exception):
    """Raised when Groq returns unparseable or invalid output."""
    pass


async def extract(
    utterance: str,
    dom_schema: list[dict],
    known_values: dict,
) -> dict:
    """
    Core async extraction call.

    Parameters
    ----------
    utterance    : The final STT transcript for this turn.
    dom_schema   : Current live fields from DOMAnalyzer.
    known_values : Session cache of {field_id: value} already confirmed.

    Returns
    -------
    Validated dict with keys: actions, clarification_needed, spoken_response.
    date-typed actions that don't match YYYY-MM-DD are dropped with a warning.
    actions whose field_id doesn't exist in dom_schema are dropped (hallucination guard).
    """
    api_key = os.getenv("GROQ_API_KEY", "")
    if not api_key:
        raise GroqServiceError("GROQ_API_KEY is not set")

    # Lazy import so the module loads even before the package is installed
    try:
        from groq import AsyncGroq  # type: ignore
    except ImportError:
        raise GroqServiceError("groq package is not installed — run: pip install groq")

    client = AsyncGroq(api_key=api_key)

    user_payload = json.dumps({
        "utterance": utterance,
        "dom_schema": dom_schema,
        "known_values": known_values,
    }, ensure_ascii=False)

    try:
        response = await client.chat.completions.create(
            model=os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile"),
            messages=[
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user",   "content": user_payload},
            ],
            temperature=0.1,
            response_format={"type": "json_object"},
        )
    except Exception as exc:
        raise GroqServiceError(f"Groq API call failed: {exc}") from exc

    raw = response.choices[0].message.content
    try:
        result: dict[str, Any] = json.loads(raw)
    except json.JSONDecodeError as exc:
        raise GroqServiceError(f"Groq returned non-JSON: {raw[:200]}") from exc

    # -----------------------------------------------------------------------
    # Validation layer — field_id guard + date format guard
    # -----------------------------------------------------------------------
    valid_ids = {f.get("id") for f in dom_schema}
    # Build a map of field_id → input_type for date checking
    type_map: dict[str, str] = {f.get("id", ""): f.get("input_type", "text") for f in dom_schema}

    validated_actions = []
    for action in result.get("actions", []):
        fid = action.get("field_id", "")
        val = action.get("value", "")

        # Hallucination guard
        if fid not in valid_ids:
            logger.warning("Groq hallucinated field_id=%r — dropping action", fid)
            continue

        # Date format guard
        if type_map.get(fid) == "date":
            if not DATE_RE.match(str(val)):
                logger.warning(
                    "Groq returned non-ISO date value=%r for field=%r — dropping action",
                    val, fid,
                )
                continue

        validated_actions.append(action)

    return {
        "actions": validated_actions,
        "clarification_needed": result.get("clarification_needed"),
        "spoken_response": result.get("spoken_response", "Got it."),
    }


# ---------------------------------------------------------------------------
# Legacy shim — keeps existing code that calls groq_service.extract_form_fields
# working without changes during transition
# ---------------------------------------------------------------------------
import asyncio as _asyncio
import httpx as _httpx

GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions"

class _LegacyGroqService:
    def __init__(self):
        self.api_key = os.getenv("GROQ_API_KEY", "")
        self.model_name = os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile")

    async def extract_form_fields(self, transcript, form_schema, existing_memory):
        """Legacy interface used by the old speech/routes.py path."""
        try:
            result = await extract(
                utterance=transcript,
                dom_schema=form_schema,
                known_values=existing_memory,
            )
            # Map new format → old format expected by legacy callers
            return {
                "actions": [
                    {"type": "FILL", "targetId": a["field_id"], "value": a["value"]}
                    for a in result["actions"]
                ],
                "memory": {**existing_memory, **{a["field_id"]: a["value"] for a in result["actions"]}},
                "spokenResponse": result["spoken_response"],
            }
        except GroqServiceError as exc:
            return {
                "actions": [],
                "memory": existing_memory,
                "spokenResponse": f"Error: {exc}",
            }

groq_service = _LegacyGroqService()
