"""
Relay Voice Agent — Full-Duplex WebSocket Handler
Route: /ws/agent

Message protocol exactly as specified in §4 of the master prompt.

Flow per connection:
  1. session_init  → create SQLite row, open Deepgram STT live WS
  2. binary frames → forward to Deepgram STT
  3. dom_update    → merge fields into SQLite session cache
  4. barge_in      → cancel in-flight TTS task
  5. mic_toggle    → informational / logging
  6. Deepgram speech_final → call Groq → send agent_action → stream TTS
  7. WebSocketDisconnect → close DG connection, cancel TTS, delete session row
"""

import asyncio
import base64
import json
import logging
import os
import uuid
from typing import Optional

import httpx
from fastapi import APIRouter, WebSocket, WebSocketDisconnect

from app.ai.groq_service import extract, GroqServiceError
from app.core.database import (
    clear_session_state,
    get_session_state,
    save_session_state,
)

logger = logging.getLogger(__name__)
router = APIRouter()

# ---------------------------------------------------------------------------
# Deepgram constants
# ---------------------------------------------------------------------------
DG_STT_URL = (
    "wss://api.deepgram.com/v1/listen"
    "?model=nova-2"
    "&encoding=linear16"
    "&sample_rate=16000"
    "&channels=1"
    "&interim_results=true"
    "&endpointing=300"
    "&punctuate=true"
)

DG_TTS_URL = "https://api.deepgram.com/v1/speak?model=aura-asteria-en&encoding=mp3"


# ---------------------------------------------------------------------------
# Helper: stream Deepgram TTS, yield base64 chunks
# ---------------------------------------------------------------------------
async def _stream_tts(text: str, dg_api_key: str):
    """
    Calls Deepgram Aura TTS as a streaming HTTP POST.
    Yields raw bytes chunks as they arrive — caller base64-encodes them.
    """
    headers = {
        "Authorization": f"Token {dg_api_key}",
        "Content-Type": "application/json",
    }
    payload = {"text": text}
    async with httpx.AsyncClient(timeout=30.0) as client:
        async with client.stream("POST", DG_TTS_URL, json=payload, headers=headers) as resp:
            resp.raise_for_status()
            async for chunk in resp.aiter_bytes(chunk_size=4096):
                if chunk:
                    yield chunk


# ---------------------------------------------------------------------------
# Main WebSocket handler
# ---------------------------------------------------------------------------
@router.websocket("/ws/agent")
async def voice_agent_ws(websocket: WebSocket):
    await websocket.accept()

    session_id: Optional[str] = None
    dg_ws = None                       # Deepgram STT live WebSocket
    dg_receive_task: Optional[asyncio.Task] = None
    dg_send_task: Optional[asyncio.Task] = None
    tts_task: Optional[asyncio.Task] = None
    audio_queue: asyncio.Queue = asyncio.Queue()

    dg_api_key = os.getenv("DEEPGRAM_API_KEY", "")

    # -----------------------------------------------------------------------
    # Inner: open Deepgram STT live connection
    # -----------------------------------------------------------------------
    async def _open_deepgram_stt():
        nonlocal dg_ws
        if not dg_api_key:
            await websocket.send_json({"type": "error", "code": "stt_timeout",
                                       "message": "DEEPGRAM_API_KEY not set"})
            return False
        try:
            import websockets  # type: ignore
            dg_ws = await websockets.connect(
                DG_STT_URL,
                extra_headers={"Authorization": f"Token {dg_api_key}"},
                ping_interval=20,
            )
            return True
        except Exception as exc:
            logger.error("Failed to connect to Deepgram STT: %s", exc)
            await websocket.send_json({"type": "error", "code": "stt_timeout",
                                       "message": f"Deepgram STT connect failed: {exc}"})
            return False

    # -----------------------------------------------------------------------
    # Inner: forward audio chunks queue → Deepgram
    # -----------------------------------------------------------------------
    async def _send_audio_to_dg():
        while True:
            try:
                chunk = await audio_queue.get()
                if dg_ws:
                    await dg_ws.send(chunk)
                audio_queue.task_done()
            except asyncio.CancelledError:
                break
            except Exception as exc:
                logger.warning("DG send error: %s", exc)
                break

    # -----------------------------------------------------------------------
    # Inner: receive Deepgram STT events → relay + trigger Groq on speech_final
    # -----------------------------------------------------------------------
    async def _receive_from_dg():
        nonlocal tts_task
        while True:
            try:
                if not dg_ws:
                    await asyncio.sleep(0.05)
                    continue

                raw = await dg_ws.recv()
                data = json.loads(raw)

                # ---- Deepgram response structure ----
                msg_type = data.get("type", "")
                if msg_type == "Results":
                    channel = data.get("channel", {})
                    alts = channel.get("alternatives", [{}])
                    transcript = alts[0].get("transcript", "").strip()
                    is_final = data.get("is_final", False)
                    speech_final = data.get("speech_final", False)

                    if not transcript:
                        continue

                    if is_final and not speech_final:
                        # Interim / partial result — send to UI for live subtitles only
                        await websocket.send_json({
                            "type": "transcript_partial",
                            "text": transcript,
                        })

                    elif speech_final:
                        # Natural pause endpoint — trigger the full pipeline
                        await websocket.send_json({
                            "type": "transcript_final",
                            "text": transcript,
                        })
                        await _run_agent_turn(transcript)

            except asyncio.CancelledError:
                break
            except Exception as exc:
                logger.warning("DG receive error: %s", exc)
                break

    # -----------------------------------------------------------------------
    # Inner: full agent turn — Groq + TTS streaming
    # -----------------------------------------------------------------------
    async def _run_agent_turn(transcript: str):
        nonlocal tts_task

        # Pull current session state
        state = get_session_state(session_id) or {
            "form_state": {},
            "extracted_memory": {},
        }
        dom_schema: list = state["form_state"]
        known_values: dict = state["extracted_memory"]

        # ---- Call Groq ----
        try:
            result = await extract(
                utterance=transcript,
                dom_schema=dom_schema if isinstance(dom_schema, list) else [],
                known_values=known_values,
            )
        except GroqServiceError as exc:
            logger.error("Groq error: %s", exc)
            await websocket.send_json({
                "type": "error",
                "code": "groq_error",
                "message": str(exc),
            })
            return

        # ---- Save session ----
        new_known = {**known_values, **{a["field_id"]: a["value"] for a in result["actions"]}}
        save_session_state(session_id, dom_schema, new_known)

        # ---- Send agent_action ----
        await websocket.send_json({
            "type": "agent_action",
            "actions": result["actions"],
        })

        # ---- Clarification if needed (voice only, no DOM action) ----
        spoken = result.get("clarification_needed") or result.get("spoken_response", "Got it.")

        # ---- Stream TTS ----
        if not dg_api_key:
            # No TTS key — skip audio, just send the text
            return

        async def _tts_stream():
            try:
                await websocket.send_json({"type": "agent_speech_start"})
                async for chunk in _stream_tts(spoken, dg_api_key):
                    await websocket.send_json({
                        "type": "tts_audio_chunk",
                        "data": base64.b64encode(chunk).decode(),
                    })
                await websocket.send_json({"type": "agent_speech_end"})
            except asyncio.CancelledError:
                # barge_in cancelled us — send end so client clears queue
                try:
                    await websocket.send_json({"type": "agent_speech_end"})
                except Exception:
                    pass
            except Exception as exc:
                logger.error("TTS stream error: %s", exc)
                try:
                    await websocket.send_json({
                        "type": "error",
                        "code": "tts_error",
                        "message": str(exc),
                    })
                    await websocket.send_json({"type": "agent_speech_end"})
                except Exception:
                    pass

        # Cancel any in-flight TTS before starting new one
        if tts_task and not tts_task.done():
            tts_task.cancel()
        tts_task = asyncio.create_task(_tts_stream())

    # -----------------------------------------------------------------------
    # Main receive loop
    # -----------------------------------------------------------------------
    try:
        # --- Step 1: wait for session_init ---
        raw_init = await websocket.receive_text()
        init_msg = json.loads(raw_init)

        if init_msg.get("type") != "session_init":
            await websocket.send_json({
                "type": "error",
                "code": "protocol",
                "message": "First message must be session_init",
            })
            return

        session_id = init_msg.get("session_id") or str(uuid.uuid4())
        save_session_state(session_id, [], {})
        logger.info("Session started: %s", session_id)

        # --- Step 2: open Deepgram STT ---
        connected = await _open_deepgram_stt()
        if not connected:
            return

        # --- Step 3: spawn background tasks ---
        dg_send_task = asyncio.create_task(_send_audio_to_dg())
        dg_receive_task = asyncio.create_task(_receive_from_dg())

        await websocket.send_json({"type": "status", "status": "ready", "session_id": session_id})

        # --- Step 4: main loop ---
        while True:
            message = await websocket.receive()

            # Binary frame → audio chunk for Deepgram STT
            if "bytes" in message and message["bytes"]:
                await audio_queue.put(message["bytes"])
                continue

            # Text frame → parse and route by type
            if "text" in message:
                try:
                    msg = json.loads(message["text"])
                except json.JSONDecodeError:
                    continue

                msg_type = msg.get("type", "")

                if msg_type == "dom_update":
                    # Merge incoming fields into session form_state
                    fields = msg.get("fields", [])
                    state = get_session_state(session_id) or {
                        "form_state": [],
                        "extracted_memory": {},
                    }
                    save_session_state(session_id, fields, state["extracted_memory"])

                elif msg_type == "barge_in":
                    # Cancel in-flight TTS immediately
                    if tts_task and not tts_task.done():
                        tts_task.cancel()
                        logger.info("Barge-in: TTS cancelled for session %s", session_id)

                elif msg_type == "mic_toggle":
                    active = msg.get("active", True)
                    logger.info("mic_toggle active=%s session=%s", active, session_id)

                # (legacy compat) old schema_update message
                elif msg_type == "schema_update":
                    fields = msg.get("schema", [])
                    state = get_session_state(session_id) or {
                        "form_state": [],
                        "extracted_memory": {},
                    }
                    save_session_state(session_id, fields, state["extracted_memory"])

    except WebSocketDisconnect:
        logger.info("Client disconnected: session=%s", session_id)
    except Exception as exc:
        logger.error("Unexpected WS error session=%s: %s", session_id, exc)
    finally:
        # ---- Cleanup ----
        if dg_send_task:
            dg_send_task.cancel()
        if dg_receive_task:
            dg_receive_task.cancel()
        if tts_task and not tts_task.done():
            tts_task.cancel()
        if dg_ws:
            try:
                await dg_ws.close()
            except Exception:
                pass
        if session_id:
            clear_session_state(session_id)
        logger.info("Session cleaned up: %s", session_id)


# ---------------------------------------------------------------------------
# Legacy route alias — keeps the old /ws/voice-agent path working
# so existing extension code doesn't break during transition
# ---------------------------------------------------------------------------
@router.websocket("/ws/voice-agent")
async def voice_agent_ws_legacy(websocket: WebSocket):
    """
    Thin shim: accepts the old connection format and adapts it to the new protocol.
    The old first message was: {"sessionId": "...", "schema": [...]}
    We translate it to: {"type": "session_init", "session_id": "..."}
    then call the new handler.
    """
    await websocket.accept()

    session_id = None
    dg_ws = None
    dg_send_task = None
    dg_receive_task = None
    tts_task = None
    audio_queue: asyncio.Queue = asyncio.Queue()
    dg_api_key = os.getenv("DEEPGRAM_API_KEY", "")

    try:
        # Old handshake: {sessionId, schema}
        raw_init = await websocket.receive_text()
        init_msg = json.loads(raw_init)
        session_id = init_msg.get("sessionId") or init_msg.get("session_id") or str(uuid.uuid4())
        initial_schema = init_msg.get("schema", [])
        save_session_state(session_id, initial_schema, {})

        if not dg_api_key:
            await websocket.send_json({"type": "error", "message": "DEEPGRAM_API_KEY not set"})
            return

        import websockets  # type: ignore
        dg_ws = await websockets.connect(
            DG_STT_URL,
            extra_headers={"Authorization": f"Token {dg_api_key}"},
            ping_interval=20,
        )

        async def _send_audio():
            while True:
                try:
                    chunk = await audio_queue.get()
                    if dg_ws:
                        await dg_ws.send(chunk)
                    audio_queue.task_done()
                except asyncio.CancelledError:
                    break
                except Exception:
                    break

        async def _recv_dg():
            nonlocal tts_task
            while True:
                try:
                    raw = await dg_ws.recv()
                    data = json.loads(raw)
                    if data.get("type") == "Results":
                        channel = data.get("channel", {})
                        alts = channel.get("alternatives", [{}])
                        transcript = alts[0].get("transcript", "").strip()
                        is_final = data.get("is_final", False)
                        speech_final = data.get("speech_final", False)
                        if not transcript:
                            continue
                        if not speech_final:
                            await websocket.send_json({"type": "transcript_partial", "text": transcript})
                        else:
                            await websocket.send_json({"type": "transcript_final", "text": transcript})
                            # Run Groq
                            state = get_session_state(session_id) or {"form_state": [], "extracted_memory": {}}
                            try:
                                result = await extract(
                                    utterance=transcript,
                                    dom_schema=state["form_state"] if isinstance(state["form_state"], list) else [],
                                    known_values=state["extracted_memory"],
                                )
                                new_known = {**state["extracted_memory"], **{a["field_id"]: a["value"] for a in result["actions"]}}
                                save_session_state(session_id, state["form_state"], new_known)
                                await websocket.send_json({"type": "agent_action", "actions": result["actions"]})
                                spoken = result.get("clarification_needed") or result.get("spoken_response", "Got it.")
                                # Stream TTS
                                if dg_api_key:
                                    async def _tts():
                                        try:
                                            await websocket.send_json({"type": "agent_speech_start"})
                                            async for chunk in _stream_tts(spoken, dg_api_key):
                                                await websocket.send_json({"type": "tts_audio_chunk", "data": base64.b64encode(chunk).decode()})
                                            await websocket.send_json({"type": "agent_speech_end"})
                                        except asyncio.CancelledError:
                                            try:
                                                await websocket.send_json({"type": "agent_speech_end"})
                                            except Exception:
                                                pass
                                        except Exception as e:
                                            logger.error("Legacy TTS error: %s", e)
                                    if tts_task and not tts_task.done():
                                        tts_task.cancel()
                                    tts_task = asyncio.create_task(_tts())
                            except GroqServiceError as e:
                                await websocket.send_json({"type": "error", "code": "groq_error", "message": str(e)})
                except asyncio.CancelledError:
                    break
                except Exception:
                    break

        dg_send_task = asyncio.create_task(_send_audio())
        dg_receive_task = asyncio.create_task(_recv_dg())
        await websocket.send_json({"type": "status", "status": "ready"})

        while True:
            message = await websocket.receive()
            if "bytes" in message and message["bytes"]:
                await audio_queue.put(message["bytes"])
            elif "text" in message:
                try:
                    msg = json.loads(message["text"])
                    t = msg.get("type", "")
                    if t == "dom_update":
                        state = get_session_state(session_id) or {"form_state": [], "extracted_memory": {}}
                        save_session_state(session_id, msg.get("fields", []), state["extracted_memory"])
                    elif t == "barge_in":
                        if tts_task and not tts_task.done():
                            tts_task.cancel()
                    elif t in ("schema_update",):
                        state = get_session_state(session_id) or {"form_state": [], "extracted_memory": {}}
                        save_session_state(session_id, msg.get("schema", []), state["extracted_memory"])
                except Exception:
                    pass

    except WebSocketDisconnect:
        pass
    finally:
        if dg_send_task:
            dg_send_task.cancel()
        if dg_receive_task:
            dg_receive_task.cancel()
        if tts_task and not tts_task.done():
            tts_task.cancel()
        if dg_ws:
            try:
                await dg_ws.close()
            except Exception:
                pass
        if session_id:
            clear_session_state(session_id)
