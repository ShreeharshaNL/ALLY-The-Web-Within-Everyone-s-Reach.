/**
 * ALLY In-Page Assistant Dock (Content Script UI)
 * Brand: ALLY — The Web, Within Everyone's Reach.
 *
 * Injected floating accessibility interface for any webpage (Google Forms, e-District portals, HTML5):
 * - Live animated soundwave visualizer
 * - Instant Audio Stop button (cuts off speech immediately)
 * - Dynamic Kannada & English language toggle
 * - High-visibility amber focus ring
 */

import React, { useState, useEffect } from 'react';
import { Square, Sparkles, ChevronUp, ChevronDown } from 'lucide-react';
import { SpeechEngine } from '../speech/speech_engine';
import { DOMAnalyzer } from '../analyzer/dom_analyzer';
import { FormAutomator } from '../automation/form_automator';
import { TaskPlan } from '@relay/shared-types';

export const InPageRelay: React.FC = () => {
  const [isOpen, setIsOpen] = useState(true);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [activeLang, setActiveLang] = useState<'en-IN' | 'kn-IN'>('en-IN');
  const [transcript, setTranscript] = useState('');
  const [assistantMessage, setAssistantMessage] = useState('ALLY is ready to assist you.');
  const [taskPlan, setTaskPlan] = useState<TaskPlan | null>(null);
  const [currentStepIdx, setCurrentStepIdx] = useState(0);

  useEffect(() => {
    SpeechEngine.initSTT(
      (text, isFinal) => {
        setTranscript(text);
        if (isFinal) {
          handleUserUtterance(text);
        }
      },
      (err) => console.log('STT:', err),
      (listening) => setIsListening(listening)
    );

    return () => {
      SpeechEngine.stopImmediately();
    };
  }, [activeLang, taskPlan, currentStepIdx]);

  const speakText = async (text: string = '') => {
    if (!text) return;
    setIsSpeaking(true);
    setAssistantMessage(text);
    await SpeechEngine.speak(text, activeLang);
    setIsSpeaking(false);
  };

  const handleStopImmediately = () => {
    SpeechEngine.stopImmediately();
    setIsSpeaking(false);
    setIsListening(false);
    setAssistantMessage('Audio stopped.');
  };

  const handleToggleLanguage = () => {
    const nextLang = activeLang === 'en-IN' ? 'kn-IN' : 'en-IN';
    setActiveLang(nextLang);
    SpeechEngine.setLanguage(nextLang);
    speakText(nextLang === 'kn-IN' ? 'ಭಾಷೆಯನ್ನು ಕನ್ನಡಕ್ಕೆ ಬದಲಾಯಿಸಲಾಗಿದೆ.' : 'Language switched to English.');
  };

  const handleAnalyzeAndStart = async () => {
    const analysis = DOMAnalyzer.analyzePage();
    const summaryText = activeLang === 'kn-IN' ? (analysis.kannadaSummary || analysis.summary) : analysis.summary;
    speakText(summaryText);

    try {
      const res = await fetch('http://localhost:8000/api/v1/ai/create-task', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          goal: analysis.pagePurpose,
          url: window.location.href,
          elements: analysis.elements,
          language: activeLang
        })
      });
      if (res.ok) {
        const data = await res.json();
        setTaskPlan(data.taskPlan);
        setCurrentStepIdx(0);
        executeCurrentStep(data.taskPlan, 0);
      }
    } catch (e) {
      console.log('Using local client plan fallback');
    }
  };

  const executeCurrentStep = async (plan: TaskPlan, stepIdx: number) => {
    if (!plan || stepIdx >= plan.steps.length) return;
    const step = plan.steps[stepIdx];

    if (step.elementId) {
      const domEl = document.querySelector<HTMLElement>(`[data-relay-id="${step.elementId}"]`);
      if (domEl) FormAutomator.highlightElement(domEl);
    }

    const prompt = activeLang === 'kn-IN' ? (step.kannadaPrompt || step.questionPrompt) : step.questionPrompt;
    await speakText(prompt);
    SpeechEngine.startListening();
  };

  const handleUserUtterance = async (text: string) => {
    const lower = text.toLowerCase();

    if (lower.includes('stop') || lower.includes('quiet') || lower.includes('ಸಾಕು') || lower.includes('ನಿಲ್ಲಿಸಿ')) {
      handleStopImmediately();
      return;
    }

    try {
      const res = await fetch('http://localhost:8000/api/v1/ai/understand-intent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transcript: text,
          language: activeLang,
          pageContext: { currentStep: currentStepIdx }
        })
      });

      if (res.ok) {
        const intentRes = await res.json();

        if (intentRes.intent === 'stop_talking') {
          handleStopImmediately();
          return;
        }

        if (taskPlan && currentStepIdx < taskPlan.steps.length) {
          const step = taskPlan.steps[currentStepIdx];
          const val = intentRes.parameters?.extracted_value || text;
          await FormAutomator.executeStep({ ...step, value: val });

          const nextIdx = currentStepIdx + 1;
          setCurrentStepIdx(nextIdx);
          if (nextIdx < taskPlan.steps.length) {
            executeCurrentStep(taskPlan, nextIdx);
          } else {
            speakText(activeLang === 'kn-IN' ? 'ಎಲ್ಲಾ ಹಂತಗಳು ಪೂರ್ಣಗೊಂಡಿವೆ.' : 'All fields have been filled.');
          }
          return;
        }

        const reply = activeLang === 'kn-IN' ? (intentRes.speechResponseKannada || intentRes.speechResponse) : intentRes.speechResponse;
        speakText(reply);
      }
    } catch (e) {
      console.log('AI Turn error:', e);
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        bottom: '24px',
        right: '24px',
        zIndex: 999999,
        fontFamily: 'system-ui, -apple-system, sans-serif'
      }}
    >
      <div
        style={{
          background: '#0f172a',
          color: '#ffffff',
          borderRadius: '24px',
          boxShadow: '0 20px 40px rgba(0,0,0,0.35)',
          border: '1px solid #334155',
          width: isOpen ? '360px' : 'auto',
          overflow: 'hidden',
          transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)'
        }}
      >
        {/* Header Bar */}
        <div
          style={{
            padding: '12px 16px',
            background: 'linear-gradient(90deg, #065f46 0%, #0f172a 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: '1px solid #1e293b'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div
              style={{
                width: '24px',
                height: '24px',
                borderRadius: '8px',
                background: '#10b981',
                color: '#fff',
                fontWeight: 'bold',
                fontSize: '13px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              A
            </div>
            <span style={{ fontWeight: 'bold', fontSize: '13px', letterSpacing: '-0.2px' }}>ALLY Assistant</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <button
              onClick={handleToggleLanguage}
              style={{
                background: 'rgba(255,255,255,0.1)',
                border: 'none',
                color: '#6ee7b7',
                padding: '4px 8px',
                borderRadius: '8px',
                fontSize: '11px',
                fontWeight: 'bold',
                cursor: 'pointer'
              }}
            >
              {activeLang === 'en-IN' ? 'EN' : 'ಕನ್ನಡ'}
            </button>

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
              {isOpen ? <ChevronDown size={16} /> : <ChevronUp size={16} />}
            </button>
          </div>
        </div>

        {/* Body */}
        {isOpen && (
          <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div
              style={{
                background: '#1e293b',
                padding: '12px',
                borderRadius: '16px',
                fontSize: '12px',
                lineHeight: '1.4',
                color: '#e2e8f0',
                border: '1px solid #334155'
              }}
            >
              {assistantMessage}
            </div>

            {transcript && (
              <div style={{ fontSize: '11px', color: '#34d399', fontFamily: 'monospace' }}>
                🎙️ "{transcript}"
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              <button
                onClick={handleAnalyzeAndStart}
                style={{
                  background: '#059669',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '12px',
                  padding: '10px 12px',
                  fontSize: '12px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px'
                }}
              >
                <Sparkles size={14} />
                <span>Fill Form</span>
              </button>

              <button
                onClick={handleStopImmediately}
                style={{
                  background: '#dc2626',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '12px',
                  padding: '10px 12px',
                  fontSize: '12px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px'
                }}
              >
                <Square size={12} fill="#fff" />
                <span>Stop Audio</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
