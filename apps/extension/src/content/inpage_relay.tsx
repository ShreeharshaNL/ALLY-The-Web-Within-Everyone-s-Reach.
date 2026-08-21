import React, { useState, useEffect, useRef } from 'react';
import { PageAnalysisResult, TaskPlan, TaskStep, UserProfile } from '@relay/shared-types';
import { DOMAnalyzer } from '../analyzer/dom_analyzer';
import { FormAutomator } from '../automation/form_automator';
import { SpeechEngine } from '../speech/speech_engine';
import { AccessibilityCompanion } from '../accessibility/companion';
import { StorageManager } from '../storage/storage_manager';
import { I18N, normalizeDate, normalizeIndianPhone, parseSpokenNumber, matchNavigationCommand } from '@relay/shared-utils';

export const InPageRelay: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [language, setLanguage] = useState<'en-IN' | 'kn-IN'>('en-IN');
  const [highContrast, setHighContrast] = useState(false);
  const [largeText, setLargeText] = useState(false);
  const [analysis, setAnalysis] = useState<PageAnalysisResult | null>(null);
  const [taskPlan, setTaskPlan] = useState<TaskPlan | null>(null);
  const [currentStepIndex, setCurrentStepIndex] = useState<number>(0);
  const [statusMessage, setStatusMessage] = useState<string>('Press Alt+R or click mic to start');
  const [userTranscript, setUserTranscript] = useState<string>('');
  const [showConfirmModal, setShowConfirmModal] = useState<boolean>(false);
  const [simplifiedText, setSimplifiedText] = useState<string | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);

  const apiUrlRef = useRef<string>('http://localhost:8000/api/v1');

  useEffect(() => {
    StorageManager.getPreferences().then((prefs) => {
      setLanguage(prefs.preferredSpeechLang === 'kn-IN' ? 'kn-IN' : 'en-IN');
      setHighContrast(prefs.highContrast);
      setLargeText(prefs.largeText);
      SpeechEngine.setLanguage(prefs.preferredSpeechLang);
      SpeechEngine.setRate(prefs.voiceSpeed || 0.92);
      AccessibilityCompanion.toggleHighContrast(prefs.highContrast);
      AccessibilityCompanion.toggleLargeText(prefs.largeText);
    });

    StorageManager.getProfile().then((p) => setUserProfile(p));
    StorageManager.getApiUrl().then((url) => { apiUrlRef.current = url; });

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.altKey && (e.key === 'r' || e.key === 'R')) {
        e.preventDefault();
        setIsOpen((prev) => {
          const next = !prev;
          if (next) {
            runAnalysisAndGreet();
          } else {
            SpeechEngine.stopSpeaking();
            SpeechEngine.stopListening();
          }
          return next;
        });
      } else if (e.altKey && (e.key === 'v' || e.key === 'V')) {
        e.preventDefault();
        toggleVoice();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    SpeechEngine.initSTT(
      (transcript, isFinal) => {
        setUserTranscript(transcript);
        if (isFinal) {
          handleUserUtterance(transcript);
        }
      },
      (err) => {
        setIsListening(false);
      },
      (listening) => setIsListening(listening)
    );
  }, [language, analysis, taskPlan, currentStepIndex]);

  const runAnalysisAndGreet = async () => {
    setStatusMessage(I18N[language].analyzing);
    const result = DOMAnalyzer.analyzePage();
    setAnalysis(result);

    const greet = language === 'kn-IN'
      ? `ನಮಸ್ಕಾರ! ನಾನು ರಿಲೇ. ಈ ಪುಟದಲ್ಲಿ ${result.interactiveCount} ನಮೂನೆ ಕ್ಷೇತ್ರಗಳಿವೆ. ನಾನು ನಿಮಗೆ ಹೇಗೆ ಸಹಾಯ ಮಾಡಲಿ?`
      : `Hello! I'm Relay. I found ${result.interactiveCount} form fields on this page. What would you like to do?`;
    
    setStatusMessage(result.summary);
    await SpeechEngine.speak(greet, language);
  };

  const toggleVoice = () => {
    if (isListening) {
      SpeechEngine.stopListening();
    } else {
      SpeechEngine.startListening();
    }
  };

  const handleUserUtterance = async (utterance: string) => {
    const cleanUtterance = utterance.trim();
    if (!cleanUtterance) return;
    setStatusMessage(`Heard: "${cleanUtterance}"`);

    // 1. Navigation & Correction orders (e.g. "Go back to date of birth")
    if (taskPlan && taskPlan.steps.length > 0) {
      const nav = matchNavigationCommand(cleanUtterance, taskPlan.steps);
      if (nav.isNavigation) {
        let targetIdx = nav.targetStepIndex ?? -1;
        if (targetIdx === -1) {
          targetIdx = Math.max(0, currentStepIndex - 1);
        }

        const targetStep = taskPlan.steps[targetIdx];
        if (targetStep) {
          setCurrentStepIndex(targetIdx);
          setShowConfirmModal(false);

          const ackMsg = language === 'kn-IN'
            ? `${targetStep.elementLabel} ಗೆ ಹಿಂತಿರುಗಲಾಗುತ್ತಿದೆ. ${targetStep.kannadaPrompt || ''}`
            : `Going back to ${targetStep.elementLabel}. ${targetStep.questionPrompt || ''}`;

          setStatusMessage(ackMsg);
          if (targetStep.elementId) {
            const el = document.querySelector<HTMLElement>(`[data-relay-id="${targetStep.elementId}"]`);
            if (el) FormAutomator.highlightElement(el);
          }

          await SpeechEngine.speak(ackMsg, language);
          setTimeout(() => SpeechEngine.startListening(), 400);
          return;
        }
      }
    }

    // 2. Submission confirmation
    if (showConfirmModal) {
      const lower = cleanUtterance.toLowerCase();
      if (lower.includes('yes') || lower.includes('submit') || lower.includes('ಸಲ್ಲಿಸಿ') || lower.includes('ಹೌದು') || lower.includes('confirm')) {
        await executeFinalSubmission();
      } else if (lower.includes('no') || lower.includes('cancel') || lower.includes('ಬೇಡ') || lower.includes('ನಿಲ್ಲಿಸಿ')) {
        setShowConfirmModal(false);
        const cancelMsg = language === 'kn-IN' ? 'ಸಲ್ಲಿಕೆಯನ್ನು ರದ್ದುಗೊಳಿಸಲಾಗಿದೆ.' : 'Submission cancelled upon your request.';
        setStatusMessage(cancelMsg);
        await SpeechEngine.speak(cancelMsg, language);
      }
      return;
    }

    // 3. Field question active
    if (taskPlan && currentStepIndex < taskPlan.steps.length) {
      const step = taskPlan.steps[currentStepIndex];
      if (step && step.action !== 'confirm_submit') {
        await processFieldAnswer(cleanUtterance, step);
        return;
      }
    }

    // 4. General Intent Understanding
    try {
      const res = await fetch(`${apiUrlRef.current}/ai/understand-intent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transcript: cleanUtterance,
          language,
          pageContext: { title: document.title, url: window.location.href }
        })
      });

      if (res.ok) {
        const data = await res.json();
        if (data.intent === 'switch_language') {
          const newLang = data.parameters.language || (language === 'en-IN' ? 'kn-IN' : 'en-IN');
          setLanguage(newLang);
          SpeechEngine.setLanguage(newLang);
          await SpeechEngine.speak(newLang === 'kn-IN' ? data.speechResponseKannada : data.speechResponse, newLang);
        } else if (data.intent === 'fill_form') {
          await startFormAutomationFlow();
        } else if (data.intent === 'read_page') {
          if (analysis) AccessibilityCompanion.readPage(analysis, language);
        } else if (data.intent === 'read_headings') {
          if (analysis) AccessibilityCompanion.readHeadings(analysis.headings, language);
        } else if (data.intent === 'explain_page') {
          handleExplainPage();
        } else {
          const resp = language === 'kn-IN' && data.speechResponseKannada ? data.speechResponseKannada : data.speechResponse;
          setStatusMessage(resp);
          await SpeechEngine.speak(resp, language);
        }
      }
    } catch (e) {
      if (cleanUtterance.toLowerCase().includes('fill') || cleanUtterance.toLowerCase().includes('ಭರ್ತಿ')) {
        await startFormAutomationFlow();
      }
    }
  };

  const startFormAutomationFlow = async () => {
    let currentAnalysis = analysis;
    if (!currentAnalysis) {
      currentAnalysis = DOMAnalyzer.analyzePage();
      setAnalysis(currentAnalysis);
    }

    let profile = userProfile;
    if (!profile) {
      profile = await StorageManager.getProfile();
      setUserProfile(profile);
    }

    try {
      const planRes = await fetch(`${apiUrlRef.current}/ai/create-task`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          goal: 'Complete Application Form',
          url: window.location.href,
          elements: currentAnalysis.elements,
          profileData: profile || {},
          language
        })
      });

      if (planRes.ok) {
        const planData = await planRes.json();
        setTaskPlan(planData.taskPlan);
        setCurrentStepIndex(0);

        const announce = language === 'kn-IN' && planData.speechAnnouncementKannada ? planData.speechAnnouncementKannada : planData.speechAnnouncement;
        setStatusMessage(announce);
        await SpeechEngine.speak(announce, language);

        executeTaskStep(planData.taskPlan, 0);
      }
    } catch (e) {
      console.error('Task plan creation failed', e);
    }
  };

  const executeTaskStep = async (plan: TaskPlan, index: number) => {
    if (index >= plan.steps.length) return;

    setCurrentStepIndex(index);
    const step = plan.steps[index];

    if (step.value && step.action !== 'confirm_submit' && step.status !== 'active') {
      setStatusMessage(`Filling ${step.elementLabel} from profile...`);
      await FormAutomator.executeStep(step);
      const ack = language === 'kn-IN'
        ? `${step.elementLabel} ಭರ್ತಿ ಮಾಡಲಾಗಿದೆ.`
        : `${step.elementLabel} filled from profile.`;
      setStatusMessage(ack);
      await SpeechEngine.speak(ack, language);

      setTimeout(() => {
        executeTaskStep(plan, index + 1);
      }, 900);
      return;
    }

    if (step.action === 'confirm_submit') {
      setShowConfirmModal(true);
      const q = language === 'kn-IN' ? step.kannadaPrompt || step.questionPrompt! : step.questionPrompt!;
      setStatusMessage(q);
      await SpeechEngine.speak(q, language);
      setTimeout(() => SpeechEngine.startListening(), 400);
      return;
    }

    const prompt = language === 'kn-IN' ? step.kannadaPrompt || step.questionPrompt! : step.questionPrompt!;
    setStatusMessage(`Step ${index + 1}/${plan.steps.length}: ${prompt}`);

    if (step.elementId) {
      const el = document.querySelector<HTMLElement>(`[data-relay-id="${step.elementId}"]`);
      if (el) FormAutomator.highlightElement(el);
    }

    await SpeechEngine.speak(prompt, language);
    setTimeout(() => SpeechEngine.startListening(), 400);
  };

  const processFieldAnswer = async (utterance: string, step: TaskStep) => {
    if (!taskPlan) return;

    let formattedValue: any = utterance;
    const labelLower = (step.elementLabel || '').toLowerCase();

    if (step.action === 'fill_text' && (labelLower.includes('birth') || labelLower.includes('dob') || labelLower.includes('date'))) {
      formattedValue = normalizeDate(utterance);
    } else if (labelLower.includes('mobile') || labelLower.includes('phone') || labelLower.includes('contact')) {
      formattedValue = normalizeIndianPhone(utterance);
    } else if (labelLower.includes('income') || labelLower.includes('salary') || labelLower.includes('pin')) {
      formattedValue = parseSpokenNumber(utterance);
    }

    step.value = formattedValue;
    step.status = 'completed';
    await FormAutomator.executeStep(step);

    const confirmation = language === 'kn-IN'
      ? `${step.elementLabel} ದಾಖಲಿಸಲಾಗಿದೆ.`
      : `${step.elementLabel} set to "${formattedValue}".`;

    setStatusMessage(confirmation);
    await SpeechEngine.speak(confirmation, language);

    const nextIdx = currentStepIndex + 1;
    setTimeout(() => {
      executeTaskStep(taskPlan, nextIdx);
    }, 800);
  };

  const executeFinalSubmission = async () => {
    setShowConfirmModal(false);
    const subMsg = language === 'kn-IN' ? 'ನಿಮ್ಮ ಪರವಾಗಿ ಅರ್ಜಿಯನ್ನು ಸಲ್ಲಿಸಲಾಗುತ್ತಿದೆ...' : 'Submitting your application with confirmation...';
    setStatusMessage(subMsg);
    await SpeechEngine.speak(subMsg, language);

    if (taskPlan && currentStepIndex < taskPlan.steps.length) {
      await FormAutomator.executeStep(taskPlan.steps[currentStepIndex]);
    } else {
      const btn = document.querySelector<HTMLElement>('button[type="submit"], input[type="submit"]');
      if (btn) btn.click();
    }

    const doneMsg = language === 'kn-IN' ? 'ಅರ್ಜಿಯನ್ನು ಯಶಸ್ವಿಯಾಗಿ ಸಲ್ಲಿಸಲಾಗಿದೆ!' : 'Application submitted successfully!';
    setStatusMessage(doneMsg);
    await SpeechEngine.speak(doneMsg, language);
    FormAutomator.clearHighlight();
  };

  const handleExplainPage = async () => {
    const textSample = document.body.innerText.slice(0, 600);
    try {
      const res = await fetch(`${apiUrlRef.current}/ai/explain`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: textSample, language })
      });
      if (res.ok) {
        const data = await res.json();
        const expl = language === 'kn-IN' && data.explanationKannada ? data.explanationKannada : data.simplified;
        setSimplifiedText(expl);
        setStatusMessage(expl);
        await SpeechEngine.speak(expl, language);
      }
    } catch (e) {}
  };

  const toggleHighContrastMode = () => {
    const next = !highContrast;
    setHighContrast(next);
    AccessibilityCompanion.toggleHighContrast(next);
    StorageManager.savePreferences({ highContrast: next });
    const msg = next ? I18N[language].high_contrast_on : I18N[language].high_contrast_off;
    SpeechEngine.speak(msg, language);
  };

  const toggleLanguage = () => {
    const next = language === 'en-IN' ? 'kn-IN' : 'en-IN';
    setLanguage(next);
    SpeechEngine.setLanguage(next);
    StorageManager.savePreferences({ preferredSpeechLang: next });
    const msg = next === 'kn-IN' ? 'ಭಾಷೆಯನ್ನು ಕನ್ನಡಕ್ಕೆ ಬದಲಾಯಿಸಲಾಗಿದೆ.' : 'Language switched to English.';
    setStatusMessage(msg);
    SpeechEngine.speak(msg, next);
  };

  return (
    <>
      <button
        id="relay-inpage-dock-btn"
        aria-label="Toggle Relay Accessibility Assistant"
        onClick={() => {
          setIsOpen(!isOpen);
          if (!isOpen) runAnalysisAndGreet();
        }}
        style={{
          position: 'fixed',
          bottom: '24px',
          right: '24px',
          zIndex: 999999,
          background: highContrast ? '#000000' : 'linear-gradient(135deg, #059669, #0d9488)',
          color: '#ffffff',
          border: highContrast ? '3px solid #f59e0b' : '2px solid rgba(255,255,255,0.4)',
          borderRadius: '50px',
          padding: '12px 20px',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          boxShadow: '0 10px 25px rgba(0,0,0,0.25)',
          cursor: 'pointer',
          fontFamily: 'system-ui, -apple-system, sans-serif',
          fontSize: '15px',
          fontWeight: 600,
          transition: 'all 0.2s ease',
        }}
      >
        <span style={{ fontSize: '18px' }}>🎙️</span>
        <span>{language === 'kn-IN' ? 'ರಿಲೇ ಸಹಾಯಕ' : 'Relay Assistant'}</span>
        <span style={{ fontSize: '11px', background: 'rgba(255,255,255,0.2)', padding: '2px 6px', borderRadius: '4px' }}>Alt+R</span>
      </button>

      {isOpen && (
        <aside
          id="relay-inpage-panel"
          role="region"
          aria-label="Relay AI Accessibility Assistant Controls"
          style={{
            position: 'fixed',
            bottom: '85px',
            right: '24px',
            width: '380px',
            maxHeight: '80vh',
            overflowY: 'auto',
            zIndex: 999999,
            backgroundColor: highContrast ? '#000000' : '#ffffff',
            color: highContrast ? '#ffffff' : '#1e293b',
            border: highContrast ? '3px solid #f59e0b' : '1px solid #e2e8f0',
            borderRadius: '16px',
            boxShadow: '0 20px 40px rgba(0,0,0,0.25)',
            fontFamily: 'system-ui, -apple-system, sans-serif',
            padding: '18px',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
          }}
        >
          <div style={{ display: 'flex', justifySelf: 'stretch', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #e2e8f0', paddingBottom: '10px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#10b981' }} />
              <strong style={{ fontSize: '16px', letterSpacing: '0.5px' }}>RELAY</strong>
              <span style={{ fontSize: '11px', background: '#e0e7ff', color: '#3730a3', padding: '2px 8px', borderRadius: '10px', fontWeight: 600 }}>
                {language === 'kn-IN' ? 'ಕನ್ನಡ' : 'English'}
              </span>
            </div>
            <div style={{ display: 'flex', gap: '6px' }}>
              <button
                onClick={toggleLanguage}
                title="Switch Language"
                style={{ padding: '4px 8px', fontSize: '12px', borderRadius: '6px', border: '1px solid #cbd5e1', background: '#f8fafc', cursor: 'pointer', fontWeight: 600 }}
              >
                {language === 'kn-IN' ? 'EN' : 'ಕನ್ನಡ'}
              </button>
              <button
                onClick={() => setIsOpen(false)}
                aria-label="Close Relay Assistant"
                style={{ background: 'transparent', border: 'none', fontSize: '16px', cursor: 'pointer', color: '#64748b' }}
              >
                ✕
              </button>
            </div>
          </div>

          <div
            style={{
              padding: '12px',
              borderRadius: '10px',
              background: isListening ? '#fef3c7' : highContrast ? '#111827' : '#f1f5f9',
              border: isListening ? '2px solid #f59e0b' : '1px solid #cbd5e1',
              fontSize: '13px',
              lineHeight: 1.4,
            }}
          >
            <div style={{ fontWeight: 600, marginBottom: '4px', color: isListening ? '#92400e' : '#334155' }}>
              {isListening ? (language === 'kn-IN' ? '🔴 ಕೇಳಿಸಿಕೊಳ್ಳುತ್ತಿದ್ದೇನೆ... (ಮಾತನಾಡಿ)' : '🔴 Listening... (Speak naturally)') : '📢 Status'}
            </div>
            <div>{statusMessage}</div>
            {userTranscript && (
              <div style={{ marginTop: '6px', fontSize: '12px', fontWeight: 600, color: '#047857' }}>
                "{userTranscript}"
              </div>
            )}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
            <button
              onClick={toggleVoice}
              style={{
                gridColumn: 'span 2',
                padding: '12px',
                borderRadius: '10px',
                background: isListening ? '#dc2626' : '#059669',
                color: '#ffffff',
                border: 'none',
                fontWeight: 600,
                fontSize: '14px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                cursor: 'pointer',
              }}
            >
              <span>{isListening ? '⏹️' : '🎙️'}</span>
              <span>{isListening ? (language === 'kn-IN' ? 'ಧ್ವನಿ ನಿಲ್ಲಿಸಿ' : 'Stop Listening') : (language === 'kn-IN' ? 'ಧ್ವನಿ ಪ್ರಾರಂಭಿಸಿ' : 'Start Voice Assistant')}</span>
            </button>

            <button
              onClick={startFormAutomationFlow}
              style={{
                padding: '9px',
                borderRadius: '8px',
                background: '#4f46e5',
                color: '#ffffff',
                border: 'none',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              ✍️ {language === 'kn-IN' ? 'ಫಾರ್ಮ್ ಭರ್ತಿ ಮಾಡಿ' : 'Fill Form'}
            </button>

            <button
              onClick={() => analysis && AccessibilityCompanion.readPage(analysis, language)}
              style={{
                padding: '9px',
                borderRadius: '8px',
                background: '#0284c7',
                color: '#ffffff',
                border: 'none',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              🔊 {language === 'kn-IN' ? 'ಪುಟ ಓದಿ' : 'Read Page'}
            </button>

            <button
              onClick={handleExplainPage}
              style={{
                padding: '9px',
                borderRadius: '8px',
                background: '#f8fafc',
                color: '#334155',
                border: '1px solid #cbd5e1',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              💡 {language === 'kn-IN' ? 'ವಿವರಿಸಿ' : 'Explain Page'}
            </button>

            <button
              onClick={toggleHighContrastMode}
              style={{
                padding: '9px',
                borderRadius: '8px',
                background: highContrast ? '#f59e0b' : '#f8fafc',
                color: highContrast ? '#000000' : '#334155',
                border: '1px solid #cbd5e1',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              👁️ {highContrast ? 'Contrast ON' : 'High Contrast'}
            </button>
          </div>

          <div style={{ background: '#f8fafc', padding: '10px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '11px', color: '#64748b' }}>
            <strong>💡 You can say anytime:</strong>
            <div>• "Go back to Date of Birth" or "Change Name"</div>
            <div>• "Switch to Kannada" / "ಇಂಗ್ಲಿಷ್‌ಗೆ ಬದಲಿಸಿ"</div>
          </div>

          {simplifiedText && (
            <div style={{ background: '#ecfdf5', padding: '10px', borderRadius: '8px', border: '1px solid #6ee7b7', fontSize: '13px' }}>
              <div style={{ fontWeight: 600, color: '#065f46', marginBottom: '4px' }}>
                💡 {I18N[language].simplify_header}
              </div>
              <div style={{ color: '#047857' }}>{simplifiedText}</div>
            </div>
          )}

          {showConfirmModal && (
            <div
              style={{
                padding: '14px',
                borderRadius: '10px',
                background: '#fff1f2',
                border: '2px solid #e11d48',
                color: '#9f1239',
              }}
            >
              <div style={{ fontWeight: 700, fontSize: '14px', marginBottom: '6px' }}>
                ⚠️ {language === 'kn-IN' ? 'ಅಂತಿಮ ಸಲ್ಲಿಕೆ ದೃಢೀಕರಣ' : 'Form Submission Confirmation'}
              </div>
              <p style={{ fontSize: '12px', margin: '0 0 10px 0' }}>
                {language === 'kn-IN'
                  ? 'ಎಲ್ಲಾ ವಿವರಗಳನ್ನು ಪರಿಶೀಲಿಸಲಾಗಿದೆ. ನಿಮ್ಮ ಸ್ಪಷ್ಟ ಒಪ್ಪಿಗೆಯ ನಂತರವೇ ಫಾರ್ಮ್ ಸಲ್ಲಿಸಲಾಗುತ್ತದೆ.'
                  : 'Relay will never silently submit without your explicit consent. Would you like to proceed?'}
              </p>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  onClick={executeFinalSubmission}
                  style={{
                    flex: 1,
                    padding: '8px',
                    borderRadius: '6px',
                    background: '#e11d48',
                    color: '#ffffff',
                    border: 'none',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  ✓ {language === 'kn-IN' ? 'ಹೌದು, ಸಲ್ಲಿಸಿ' : 'Yes, Submit'}
                </button>
                <button
                  onClick={() => setShowConfirmModal(false)}
                  style={{
                    flex: 1,
                    padding: '8px',
                    borderRadius: '6px',
                    background: '#f1f5f9',
                    color: '#334155',
                    border: '1px solid #cbd5e1',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  ✕ {language === 'kn-IN' ? 'ರದ್ದುಮಾಡಿ' : 'Cancel'}
                </button>
              </div>
            </div>
          )}
        </aside>
      )}
    </>
  );
};
