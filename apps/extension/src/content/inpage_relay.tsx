/**
 * ALLY In-Page Assistant Dock (Content Script UI)
 * Brand: ALLY — The Web, Within Everyone's Reach.
 *
 * Injected floating accessibility interface for any webpage.
 * Supports:
 * - Alt + Space global shortcut to toggle Voice Co-worker
 * - Isolated maximum z-index (2147483647 !important)
 * - Full-duplex WebSocket audio streaming & barge-in
 * - Dynamic form filling and visual highlights
 */

import React, { useState, useEffect, useRef } from 'react';
import { Square, Sparkles, ChevronUp, ChevronDown, Mic, MicOff } from 'lucide-react';
import { DOMAnalyzer } from '../analyzer/dom_analyzer';
import { FormAutomator } from '../automation/form_automator';
import { VoiceStreamer } from '../speech/voice_streamer';

export const InPageRelay: React.FC = () => {
  const [isOpen, setIsOpen] = useState(true);
  const [isActive, setIsActive] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [assistantMessage, setAssistantMessage] = useState('Press Alt + Space or click Start Co-worker to begin.');
  const [statusBadge, setStatusBadge] = useState<'idle' | 'connecting' | 'ready' | 'error'>('idle');
  
  const streamerRef = useRef<VoiceStreamer | null>(null);

  // Initialize Voice Streamer once or recreate when session state changes
  const toggleVoiceAgent = async () => {
    if (isActive) {
      // Stop the session
      if (streamerRef.current) {
        streamerRef.current.stop();
        streamerRef.current = null;
      }
      setIsActive(false);
      setTranscript('');
      setAssistantMessage('Voice Co-worker stopped.');
    } else {
      // Start the session
      setAssistantMessage('Connecting to AI Voice Co-worker...');
      setStatusBadge('connecting');
      const sessionId = `session-${Math.random().toString(36).substr(2, 9)}`;
      
      const streamer = new VoiceStreamer(
        sessionId,
        // onTranscript
        (text, isFinal) => {
          setTranscript(text);
        },
        // onAction (agent_action)
        (actions, _spoken) => {
          actions.forEach((action: any) => {
            // New protocol: {field_id, value, action:"fill"}
            // Legacy protocol: {type:"FILL", targetId, value}
            const targetId = action.field_id ?? action.targetId;
            const value = action.value ?? '';
            if (targetId) {
              FormAutomator.executeAction({ type: 'FILL', targetId, value });
            }
          });
        },
        // onStatus
        (status, detail) => {
          setStatusBadge(status);
          if (status === 'ready') setAssistantMessage('AI Voice Co-worker ready. Speak now.');
          if (status === 'error') setAssistantMessage(`Error: ${detail ?? 'Connection failed'}`);
        }
      );

      streamerRef.current = streamer;
      setIsActive(true);

      // New canonical path /ws/agent, falls back to legacy /ws/voice-agent if needed
      await streamer.start('ws://localhost:8000/ws/agent');
    }
  };

  // Keyboard shortcut listener: Alt + Space
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.altKey && e.code === 'Space') {
        e.preventDefault();
        toggleVoiceAgent();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      if (streamerRef.current) {
        streamerRef.current.stop();
      }
    };
  }, [isActive]);

  return (
    <div
      style={{
        position: 'fixed',
        bottom: '24px',
        right: '24px',
        zIndex: 2147483647, // Isolated max z-index as specified
        fontFamily: 'system-ui, -apple-system, sans-serif'
      }}
    >
      <div
        style={{
          background: 'rgba(15, 23, 42, 0.95)',
          backdropFilter: 'blur(12px)',
          color: '#ffffff',
          borderRadius: '24px',
          boxShadow: '0 20px 40px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(255, 255, 255, 0.1)',
          width: isOpen ? '360px' : 'auto',
          overflow: 'hidden',
          transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)'
        }}
      >
        {/* Header Bar */}
        <div
          style={{
            padding: '14px 18px',
            background: 'linear-gradient(90deg, #10b981 0%, #0f172a 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: '1px solid rgba(255, 255, 255, 0.1)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: '28px',
                height: '28px',
                borderRadius: '8px',
                background: '#ffffff',
                color: '#10b981',
                fontWeight: 'bold',
                fontSize: '15px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
              }}
            >
              A
            </div>
            <span style={{ fontWeight: 'bold', fontSize: '14px', letterSpacing: '-0.2px' }}>
              ALLY Co-worker
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span
              style={{
                fontSize: '11px',
                background: 'rgba(255, 255, 255, 0.15)',
                padding: '3px 8px',
                borderRadius: '6px',
                color: '#a7f3d0',
                fontWeight: '500'
              }}
            >
              Alt + Space
            </span>
            <button
              onClick={() => setIsOpen(!isOpen)}
              style={{
                background: 'transparent',
                border: 'none',
                color: '#94a3b8',
                cursor: 'pointer',
                padding: '4px'
              }}
            >
              {isOpen ? <ChevronDown size={18} /> : <ChevronUp size={18} />}
            </button>
          </div>
        </div>

        {/* Body */}
        {isOpen && (
          <div style={{ padding: '18px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div
              style={{
                background: 'rgba(30, 41, 59, 0.7)',
                padding: '14px',
                borderRadius: '16px',
                fontSize: '13px',
                lineHeight: '1.5',
                color: '#e2e8f0',
                border: '1px solid rgba(255, 255, 255, 0.05)'
              }}
            >
              {assistantMessage}
            </div>

            {isActive && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '8px 12px',
                  background: statusBadge === 'error'
                    ? 'rgba(239, 68, 68, 0.1)'
                    : statusBadge === 'connecting'
                    ? 'rgba(251, 191, 36, 0.1)'
                    : 'rgba(16, 185, 129, 0.1)',
                  borderRadius: '12px',
                  border: `1px solid ${
                    statusBadge === 'error'
                      ? 'rgba(239,68,68,0.25)'
                      : statusBadge === 'connecting'
                      ? 'rgba(251,191,36,0.25)'
                      : 'rgba(16, 185, 129, 0.2)'
                  }`
                }}
              >
                <div className="pulse-ring" style={{
                  width: '8px', height: '8px', borderRadius: '50%',
                  background: statusBadge === 'error' ? '#ef4444' : statusBadge === 'connecting' ? '#fbbf24' : '#10b981'
                }}></div>
                <div style={{
                  fontSize: '12px',
                  color: statusBadge === 'error' ? '#f87171' : statusBadge === 'connecting' ? '#fcd34d' : '#34d399',
                  fontWeight: '500'
                }}>
                  {statusBadge === 'connecting' ? 'Connecting...' : statusBadge === 'error' ? 'Connection Error' : 'Live Voice Feed Active'}
                </div>
              </div>
            )}


            {transcript && (
              <div
                style={{
                  fontSize: '12px',
                  color: '#fbbf24',
                  background: 'rgba(251, 191, 36, 0.05)',
                  padding: '8px 12px',
                  borderRadius: '12px',
                  border: '1px solid rgba(251, 191, 36, 0.1)',
                  fontStyle: 'italic'
                }}
              >
                🎙️ "{transcript}"
              </div>
            )}

            <button
              onClick={toggleVoiceAgent}
              style={{
                background: isActive ? '#ef4444' : '#10b981',
                color: '#ffffff',
                border: 'none',
                borderRadius: '16px',
                padding: '12px',
                fontSize: '13px',
                fontWeight: 'bold',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                boxShadow: isActive 
                  ? '0 4px 12px rgba(239, 68, 68, 0.3)' 
                  : '0 4px 12px rgba(16, 185, 129, 0.3)',
                transition: 'all 0.2s ease'
              }}
            >
              {isActive ? (
                <>
                  <MicOff size={16} />
                  <span>Stop Co-worker</span>
                </>
              ) : (
                <>
                  <Mic size={16} />
                  <span>Start Co-worker</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>
      
      {/* Styles for pulsing ring animation */}
      <style>{`
        @keyframes pulse {
          0% { transform: scale(0.95); opacity: 0.5; }
          50% { transform: scale(1.15); opacity: 1; }
          100% { transform: scale(0.95); opacity: 0.5; }
        }
        .pulse-ring {
          animation: pulse 1.5s infinite ease-in-out;
        }
      `}</style>
    </div>
  );
};
