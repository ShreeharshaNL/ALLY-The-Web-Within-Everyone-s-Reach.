/**
 * ALLY In-Page Assistant Dock & Universal Portal Reader (Content Script UI)
 * Brand: ALLY — The Web, Within Everyone's Reach.
 *
 * Capabilities:
 * 1. AI Voice Co-worker (Gemini 1.5 Flash streaming & automated form filling).
 * 2. Portal Structure Navigator (Form field counts, sections, PDF documents).
 * 3. Bureaucracy Jargon Explainer (Plain language definitions for confusing terms).
 * 4. Cross-Language Search & Pulse Highlighter (Find any element and jump to it).
 * 5. Usability & Accessibility Score (0-100 grade).
 * 6. Alt + Space / Alt + R global toggle shortcut.
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  Mic,
  MicOff,
  ChevronUp,
  ChevronDown,
  FileText,
  Search,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  Layers,
  Sparkles,
  ArrowRight,
  Activity,
  Award
} from 'lucide-react';
import { DOMAnalyzer, PageDocumentLink, JargonDefinition, UsabilityScore } from '../analyzer/dom_analyzer';
import { FormAutomator } from '../automation/form_automator';
import { VoiceStreamer } from '../speech/voice_streamer';

export const InPageRelay: React.FC = () => {
  const [isOpen, setIsOpen] = useState(true);
  const [activeTab, setActiveTab] = useState<'voice' | 'structure' | 'jargon' | 'search' | 'score'>('voice');
  
  // Voice state
  const [isActive, setIsActive] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [assistantMessage, setAssistantMessage] = useState('Press Alt + Space or click Start Assistant to begin.');
  const [statusBadge, setStatusBadge] = useState<'idle' | 'connecting' | 'ready' | 'error'>('idle');
  const streamerRef = useRef<VoiceStreamer | null>(null);

  // Portal structure state
  const [pageAnalysis, setPageAnalysis] = useState<any>(null);
  const [pageDocs, setPageDocs] = useState<PageDocumentLink[]>([]);
  const [detectedJargon, setDetectedJargon] = useState<JargonDefinition[]>([]);
  const [usabilityScore, setUsabilityScore] = useState<UsabilityScore | null>(null);
  
  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFeedback, setSearchFeedback] = useState('');

  const refreshPageData = () => {
    try {
      const analysis = DOMAnalyzer.analyzePage();
      const docs = DOMAnalyzer.extractDocuments();
      const jargon = DOMAnalyzer.detectPageJargon();
      const score = DOMAnalyzer.calculateUsabilityScore();
      setPageAnalysis(analysis);
      setPageDocs(docs);
      setDetectedJargon(jargon);
      setUsabilityScore(score);
    } catch (e) {
      console.warn('ALLY: Analysis error', e);
    }
  };

  useEffect(() => {
    refreshPageData();
    const interval = setInterval(refreshPageData, 4000);
    return () => clearInterval(interval);
  }, []);

  const toggleVoiceAgent = async () => {
    if (isActive) {
      if (streamerRef.current) {
        streamerRef.current.stop();
        streamerRef.current = null;
      }
      setIsActive(false);
      setTranscript('');
      setAssistantMessage('Voice Assistant stopped.');
    } else {
      setAssistantMessage('Connecting to AI Voice Assistant...');
      setStatusBadge('connecting');
      const sessionId = `session-${Math.random().toString(36).substr(2, 9)}`;
      
      const streamer = new VoiceStreamer(
        sessionId,
        (text) => setTranscript(text),
        (actions) => {
          actions.forEach((action: any) => {
            const targetId = action.field_id ?? action.targetId;
            const value = action.value ?? '';
            if (targetId) {
              FormAutomator.executeAction({ type: 'FILL', targetId, value });
            }
          });
        },
        (status, detail) => {
          setStatusBadge(status);
          if (status === 'ready') setAssistantMessage('AI Voice Assistant ready. Speak now in English or Kannada.');
          if (status === 'error') setAssistantMessage(`Error: ${detail ?? 'Connection failed'}`);
        }
      );

      streamerRef.current = streamer;
      setIsActive(true);
      await streamer.start('ws://localhost:8000/ws/agent');
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const res = DOMAnalyzer.searchAndHighlight(searchQuery);
    setSearchFeedback(res.message);
    setTimeout(() => setSearchFeedback(''), 4000);
  };

  const handleJumpToField = (elementId: string) => {
    const el = document.querySelector<HTMLElement>(`[data-relay-id="${elementId}"]`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      el.focus();
      DOMAnalyzer.pulseHighlight(el);
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.altKey && e.code === 'Space') || (e.altKey && e.key.toLowerCase() === 'r')) {
        e.preventDefault();
        toggleVoiceAgent();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isActive]);

  return (
    <div
      style={{
        position: 'fixed',
        bottom: '24px',
        right: '24px',
        zIndex: 2147483647,
        fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
      }}
    >
      <div
        style={{
          background: 'rgba(5, 11, 20, 0.95)',
          backdropFilter: 'blur(16px)',
          color: '#ffffff',
          borderRadius: '24px',
          boxShadow: '0 20px 50px rgba(0, 0, 0, 0.6), 0 0 0 1px rgba(16, 185, 129, 0.3)',
          width: isOpen ? '390px' : 'auto',
          overflow: 'hidden',
          transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)'
        }}
      >
        {/* Header Bar */}
        <div
          style={{
            padding: '12px 16px',
            background: 'linear-gradient(90deg, #10b981 0%, #064e3b 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: '1px solid rgba(255, 255, 255, 0.1)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '10px',
                background: '#ffffff',
                color: '#10b981',
                fontWeight: '900',
                fontSize: '16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 2px 6px rgba(0,0,0,0.3)',
                padding: '2px'
              }}
            >
              <img
                src={chrome?.runtime?.getURL ? chrome.runtime.getURL('image.png') : '/image.png'}
                alt="ALLY"
                style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                onError={(e) => {
                  (e.currentTarget as HTMLElement).style.display = 'none';
                }}
              />
            </div>
            <div>
              <span style={{ fontWeight: '900', fontSize: '13px', letterSpacing: '-0.2px', display: 'block', lineHeight: '1.2' }}>
                ALLY Portal Reader
              </span>
              <span style={{ fontSize: '9px', color: '#a7f3d0', fontFamily: 'monospace', fontWeight: 'bold' }}>
                Gemini 1.5 Flash & Accessibility
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span
              style={{
                fontSize: '10px',
                background: 'rgba(0, 0, 0, 0.3)',
                padding: '3px 7px',
                borderRadius: '6px',
                color: '#a7f3d0',
                fontWeight: 'bold',
                fontFamily: 'monospace'
              }}
            >
              Alt + Space
            </span>
            <button
              onClick={() => setIsOpen(!isOpen)}
              style={{
                background: 'transparent',
                border: 'none',
                color: '#ffffff',
                cursor: 'pointer',
                padding: '4px',
                display: 'flex',
                alignItems: 'center'
              }}
            >
              {isOpen ? <ChevronDown size={18} /> : <ChevronUp size={18} />}
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        {isOpen && (
          <div
            style={{
              display: 'flex',
              borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
              background: 'rgba(11, 19, 41, 0.6)'
            }}
          >
            <button
              onClick={() => setActiveTab('voice')}
              style={{
                flex: 1,
                padding: '9px 2px',
                background: activeTab === 'voice' ? 'rgba(16, 185, 129, 0.15)' : 'transparent',
                border: 'none',
                borderBottom: activeTab === 'voice' ? '2px solid #10b981' : '2px solid transparent',
                color: activeTab === 'voice' ? '#34d399' : '#94a3b8',
                fontSize: '10px',
                fontWeight: 'bold',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '3px'
              }}
            >
              <Mic size={12} />
              <span>Voice</span>
            </button>

            <button
              onClick={() => setActiveTab('structure')}
              style={{
                flex: 1,
                padding: '9px 2px',
                background: activeTab === 'structure' ? 'rgba(16, 185, 129, 0.15)' : 'transparent',
                border: 'none',
                borderBottom: activeTab === 'structure' ? '2px solid #10b981' : '2px solid transparent',
                color: activeTab === 'structure' ? '#34d399' : '#94a3b8',
                fontSize: '10px',
                fontWeight: 'bold',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '3px'
              }}
            >
              <Layers size={12} />
              <span>Outline</span>
            </button>

            <button
              onClick={() => setActiveTab('jargon')}
              style={{
                flex: 1,
                padding: '9px 2px',
                background: activeTab === 'jargon' ? 'rgba(16, 185, 129, 0.15)' : 'transparent',
                border: 'none',
                borderBottom: activeTab === 'jargon' ? '2px solid #10b981' : '2px solid transparent',
                color: activeTab === 'jargon' ? '#34d399' : '#94a3b8',
                fontSize: '10px',
                fontWeight: 'bold',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '3px'
              }}
            >
              <BookOpen size={12} />
              <span>Jargon</span>
            </button>

            <button
              onClick={() => setActiveTab('search')}
              style={{
                flex: 1,
                padding: '9px 2px',
                background: activeTab === 'search' ? 'rgba(16, 185, 129, 0.15)' : 'transparent',
                border: 'none',
                borderBottom: activeTab === 'search' ? '2px solid #10b981' : '2px solid transparent',
                color: activeTab === 'search' ? '#34d399' : '#94a3b8',
                fontSize: '10px',
                fontWeight: 'bold',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '3px'
              }}
            >
              <Search size={12} />
              <span>Search</span>
            </button>

            <button
              onClick={() => setActiveTab('score')}
              style={{
                flex: 1,
                padding: '9px 2px',
                background: activeTab === 'score' ? 'rgba(16, 185, 129, 0.15)' : 'transparent',
                border: 'none',
                borderBottom: activeTab === 'score' ? '2px solid #10b981' : '2px solid transparent',
                color: activeTab === 'score' ? '#34d399' : '#94a3b8',
                fontSize: '10px',
                fontWeight: 'bold',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '3px'
              }}
            >
              <Award size={12} />
              <span>Score</span>
            </button>
          </div>
        )}

        {/* Tab 1: AI Voice Automation */}
        {isOpen && activeTab === 'voice' && (
          <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div
              style={{
                background: 'rgba(30, 41, 59, 0.6)',
                padding: '12px 14px',
                borderRadius: '16px',
                fontSize: '12px',
                lineHeight: '1.5',
                color: '#e2e8f0',
                border: '1px solid rgba(255, 255, 255, 0.06)'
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
                  background: 'rgba(16, 185, 129, 0.1)',
                  borderRadius: '12px',
                  border: '1px solid rgba(16, 185, 129, 0.2)'
                }}
              >
                <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981' }} />
                <div style={{ fontSize: '11px', color: '#34d399', fontWeight: 'bold' }}>
                  Live Voice Assistant Active (kn-IN / en-IN)
                </div>
              </div>
            )}

            {transcript && (
              <div
                style={{
                  fontSize: '12px',
                  color: '#fbbf24',
                  background: 'rgba(251, 191, 36, 0.08)',
                  padding: '8px 12px',
                  borderRadius: '12px',
                  border: '1px solid rgba(251, 191, 36, 0.15)',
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
                borderRadius: '14px',
                padding: '12px',
                fontSize: '13px',
                fontWeight: 'bold',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                boxShadow: isActive ? '0 4px 12px rgba(239, 68, 68, 0.3)' : '0 4px 12px rgba(16, 185, 129, 0.3)',
                transition: 'all 0.2s ease'
              }}
            >
              {isActive ? (
                <>
                  <MicOff size={16} />
                  <span>Stop Assistant</span>
                </>
              ) : (
                <>
                  <Mic size={16} />
                  <span>Start Voice Assistant</span>
                </>
              )}
            </button>
          </div>
        )}

        {/* Tab 2: Portal Structure Outline */}
        {isOpen && activeTab === 'structure' && (
          <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '320px', overflowY: 'auto' }}>
            <div style={{ fontSize: '11px', color: '#94a3b8', display: 'flex', justifyContent: 'space-between' }}>
              <span>📑 Detected Portal Components</span>
              <span style={{ color: '#34d399', fontWeight: 'bold' }}>
                {pageAnalysis?.elements?.length || 0} Fields Found
              </span>
            </div>

            {/* Forms and Fields breakdown */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {pageAnalysis?.elements?.slice(0, 8).map((el: any, i: number) => (
                <div
                  key={i}
                  onClick={() => handleJumpToField(el.id)}
                  style={{
                    padding: '8px 12px',
                    background: 'rgba(30, 41, 59, 0.5)',
                    borderRadius: '10px',
                    border: '1px solid rgba(255, 255, 255, 0.05)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    fontSize: '11px'
                  }}
                >
                  <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '240px' }}>
                    <span style={{ color: el.required ? '#f59e0b' : '#34d399', marginRight: '6px' }}>
                      {el.required ? '●' : '○'}
                    </span>
                    <strong style={{ color: '#ffffff' }}>{el.label || `Field ${i + 1}`}</strong>
                  </div>
                  <span style={{ color: '#94a3b8', fontSize: '10px', textTransform: 'uppercase' }}>
                    Jump ▶
                  </span>
                </div>
              ))}
            </div>

            {/* PDF Documents */}
            {pageDocs.length > 0 && (
              <div style={{ marginTop: '8px', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '8px' }}>
                <span style={{ fontSize: '11px', color: '#94a3b8', display: 'block', marginBottom: '6px' }}>
                  📄 Downloadable Government PDFs ({pageDocs.length})
                </span>
                {pageDocs.map((doc, idx) => (
                  <a
                    key={idx}
                    href={doc.url}
                    target="_blank"
                    rel="noreferrer"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '6px 10px',
                      background: 'rgba(16, 185, 129, 0.08)',
                      borderRadius: '8px',
                      color: '#34d399',
                      fontSize: '11px',
                      textDecoration: 'none',
                      marginBottom: '4px'
                    }}
                  >
                    <span style={{ maxWidth: '250px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{doc.text}</span>
                    <ExternalLink size={12} />
                  </a>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Bureaucracy Jargon Explainer */}
        {isOpen && activeTab === 'jargon' && (
          <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '320px', overflowY: 'auto' }}>
            <div style={{ fontSize: '11px', color: '#94a3b8' }}>
              💡 Plain-Language Bureaucracy Explainer
            </div>
            {detectedJargon.length > 0 ? (
              detectedJargon.map((j, idx) => (
                <div
                  key={idx}
                  style={{
                    background: 'rgba(30, 41, 59, 0.6)',
                    padding: '10px 12px',
                    borderRadius: '12px',
                    border: '1px solid rgba(255, 255, 255, 0.06)'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                    <strong style={{ color: '#34d399', fontSize: '12px' }}>{j.term}</strong>
                    <span style={{ fontSize: '9px', background: 'rgba(255,255,255,0.1)', padding: '2px 6px', borderRadius: '4px', color: '#94a3b8' }}>
                      {j.category}
                    </span>
                  </div>
                  <p style={{ fontSize: '11px', color: '#e2e8f0', margin: '0 0 4px 0', lineHeight: '1.4' }}>
                    {j.meaningEn}
                  </p>
                  <p style={{ fontSize: '10px', color: '#94a3b8', margin: 0, fontStyle: 'italic' }}>
                    ಕನ್ನಡ: {j.meaningKn}
                  </p>
                </div>
              ))
            ) : (
              <div style={{ fontSize: '12px', color: '#94a3b8', textAlign: 'center', padding: '20px 0' }}>
                All terms on this page appear standard.
              </div>
            )}
          </div>
        )}

        {/* Tab 4: Cross-Language Search */}
        {isOpen && activeTab === 'search' && (
          <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <form onSubmit={handleSearch} style={{ display: 'flex', gap: '8px' }}>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search element (e.g. Date of Birth, ಲಿಂಗ)..."
                style={{
                  flex: 1,
                  padding: '8px 12px',
                  borderRadius: '10px',
                  border: '1px solid rgba(255, 255, 255, 0.15)',
                  background: 'rgba(30, 41, 59, 0.8)',
                  color: '#ffffff',
                  fontSize: '12px',
                  outline: 'none'
                }}
              />
              <button
                type="submit"
                style={{
                  padding: '8px 14px',
                  background: '#10b981',
                  color: '#000000',
                  border: 'none',
                  borderRadius: '10px',
                  fontWeight: 'bold',
                  fontSize: '12px',
                  cursor: 'pointer'
                }}
              >
                Find
              </button>
            </form>

            {searchFeedback && (
              <div
                style={{
                  fontSize: '11px',
                  color: '#34d399',
                  background: 'rgba(16, 185, 129, 0.1)',
                  padding: '8px 12px',
                  borderRadius: '10px',
                  border: '1px solid rgba(16, 185, 129, 0.2)'
                }}
              >
                {searchFeedback}
              </div>
            )}

            <div style={{ fontSize: '11px', color: '#94a3b8', lineHeight: '1.4' }}>
              Tip: Type or speak any keyword to scroll and pulse-highlight that field directly on the webpage.
            </div>
          </div>
        )}

        {/* Tab 5: Usability & Accessibility Score */}
        {isOpen && activeTab === 'score' && (
          <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <span style={{ fontSize: '10px', color: '#94a3b8', textTransform: 'uppercase', fontFamily: 'monospace' }}>
                  Page Accessibility Score
                </span>
                <div style={{ fontSize: '24px', fontWeight: '900', color: '#34d399' }}>
                  {usabilityScore?.overall || 85}/100
                </div>
              </div>
              <div
                style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '50%',
                  border: '3px solid #10b981',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '13px',
                  fontWeight: 'bold',
                  color: '#10b981'
                }}
              >
                {usabilityScore?.overall || 85}%
              </div>
            </div>

            <p style={{ fontSize: '11px', color: '#cbd5e1', lineHeight: '1.4', margin: 0 }}>
              {usabilityScore?.summary || 'Standard accessibility layout detected.'}
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '11px', marginTop: '4px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: '#94a3b8' }}>
                <span>Form Structure Quality</span>
                <strong style={{ color: '#ffffff' }}>{usabilityScore?.formQuality || 85}%</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: '#94a3b8' }}>
                <span>Semantic Navigation Landmarks</span>
                <strong style={{ color: '#ffffff' }}>{usabilityScore?.navigation || 80}%</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: '#94a3b8' }}>
                <span>Color Contrast & Focus Rings</span>
                <strong style={{ color: '#ffffff' }}>{usabilityScore?.accessibility || 90}%</strong>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
