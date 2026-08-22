import json
import asyncio
import os
from fastapi import APIRouter, WebSocket, WebSocketDisconnect
import websockets
from app.ai.groq_service import groq_service
from app.core.database import save_session_state, get_session_state, clear_session_state

router = APIRouter(prefix="/ws", tags=["ALLY Coworker Real-time WebSocket Loop"])

# Retrieve Deepgram streaming endpoint configuration
DEEPGRAM_WS_URL = "wss://api.deepgram.com/v1/listen?encoding=linear16&sample_rate=16000&channels=1"

@router.websocket("/voice-agent")
async def coworker_stream_ws(websocket: WebSocket):
    await websocket.accept()
    
    session_id = None
    form_schema = []
    deepgram_client = None
    deepgram_send_task = None
    deepgram_receive_task = None
    
    # Message queue to safely forward audio bytes to Deepgram connection task
    audio_queue = asyncio.Queue()

    async def connect_deepgram():
        nonlocal deepgram_client
        api_key = os.getenv("DEEPGRAM_API_KEY", "")
        if not api_key:
            await websocket.send_json({
                "type": "error",
                "message": "Deepgram API key not set on backend. Streaming STT is unavailable."
            })
            return False
            
        headers = {"Authorization": f"Token {api_key}"}
        try:
            deepgram_client = await websockets.connect(DEEPGRAM_WS_URL, extra_headers=headers)
            return True
        except Exception as e:
            await websocket.send_json({
                "type": "error",
                "message": f"Could not connect to Deepgram: {str(e)}"
            })
            return False

    async def send_audio_to_deepgram():
        while True:
            try:
                chunk = await audio_queue.get()
                if deepgram_client:
                    await deepgram_client.send(chunk)
                audio_queue.task_done()
            except asyncio.CancelledError:
                break
            except Exception:
                break

    async def receive_from_deepgram():
        while True:
            try:
                if not deepgram_client:
                    await asyncio.sleep(0.1)
                    continue
                    
                msg = await deepgram_client.recv()
                data = json.loads(msg)
                
                # Check for transcript channel results
                channel = data.get("channel", {})
                alternatives = channel.get("alternatives", [{}])
                transcript = alternatives[0].get("transcript", "").strip()
                is_final = data.get("is_final", False)
                
                if transcript:
                    # Send live interim transcript back to client
                    await websocket.send_json({
                        "type": "transcript",
                        "text": transcript,
                        "isFinal": is_final
                    })
                    
                    # Once final, feed the transcript to our Groq brain
                    if is_final:
                        # Load existing SQLite memory state for current session
                        state = get_session_state(session_id) or {"form_state": {}, "extracted_memory": {}}
                        memory = state["extracted_memory"]
                        
                        # Process with Llama brain via Groq
                        result = await groq_service.extract_form_fields(
                            transcript=transcript,
                            form_schema=form_schema,
                            existing_memory=memory
                        )
                        
                        # Save updated state to SQLite
                        save_session_state(session_id, form_schema, result.get("memory", {}))
                        
                        # Forward tools and conversation reply back to extension clients
                        await websocket.send_json({
                            "type": "execution",
                            "actions": result.get("actions", []),
                            "spokenResponse": result.get("spokenResponse", "")
                        })
            except asyncio.CancelledError:
                break
            except Exception as e:
                break

    try:
        # Initial Handshake payload must include session configuration
        handshake_data = await websocket.receive_text()
        config = json.loads(handshake_data)
        
        session_id = config.get("sessionId", "default-session")
        form_schema = config.get("schema", [])
        
        # Connect to Deepgram stream loop
        connected = await connect_deepgram()
        if connected:
            # Spawn forwarding tasks
            deepgram_send_task = asyncio.create_task(send_audio_to_deepgram())
            deepgram_receive_task = asyncio.create_task(receive_from_deepgram())
            
            await websocket.send_json({"type": "status", "status": "ready"})
            
            # Keep receiving binary audio frames and dynamic schema updates
            while True:
                message = await websocket.receive()
                if "bytes" in message:
                    await audio_queue.put(message["bytes"])
                elif "text" in message:
                    txt_data = json.loads(message["text"])
                    if txt_data.get("type") == "schema_update":
                        form_schema = txt_data.get("schema", [])
                        
    except WebSocketDisconnect:
        pass
    finally:
        # Cleanup tasks and sockets
        if deepgram_send_task:
            deepgram_send_task.cancel()
        if deepgram_receive_task:
            deepgram_receive_task.cancel()
        if deepgram_client:
            await deepgram_client.close()
