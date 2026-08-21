import React, { useState, useEffect, useRef } from 'react';
import { useAccessibility } from '../../context/AccessibilityContext';
import { useAuth } from '../../context/AuthContext';
import { DOMAnalyzer } from '@relay/extension/src/analyzer/dom_analyzer';
import { FormAutomator } from '@relay/extension/src/automation/form_automator';
import { SpeechEngine } from '@relay/extension/src/speech/speech_engine';
import { AccessibilityCompanion } from '@relay/extension/src/accessibility/companion';
import { api } from '../../services/api';
import { I18N, normalizeDate, normalizeIndianPhone, parseSpokenNumber, matchNavigationCommand, validateFieldInput } from '@relay/shared-utils';
import { Mic, MicOff, Volume2, Sparkles, Check, ArrowRight, Shield, Globe, Eye, X, AlertTriangle, RotateCcw } from 'lucide-react';
import { PageAnalysisResult, TaskPlan, TaskStep } from '@relay/shared-types';

export const DemoRelayAssistant: React.FC = () => {
  const { profile } = useAuth();
  const { preferences, toggleHighContrast, toggleLanguage, speak } = useAccessibility();
  const isKannada = preferences.preferredSpeechLang === 'kn-IN';
  const language = isKannada ? 'kn-IN' : 'en-IN';

  const [isOpen, setIsOpen] = useState(true);
  const [isListening, setIsListening] = useState(false);
  const [statusMessage, setStatusMessage] = useState('ALLY Assistant ready. Press Alt+R or click mic.');
  const [userTranscript, setUserTranscript] = useState('');
  const [analysis, setAnalysis] = useState<PageAnalysisResult | null>(null);
  const [taskPlan, setTaskPlan] = useState<TaskPlan | null>(null);
  const [currentStepIndex, setCurrentStepIndex] = useState<number>(0);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [simplifiedText, setSimplifiedText] = useState<string | null>(null);

  // Initialize speech recognition & shortcuts
  useEffect(() => {
    SpeechEngine.setLanguage(language);
    SpeechEngine.setRate(preferences.voiceSpeed || 0.92);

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

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.altKey && (e.key === 'r' || e.key === 'R')) {
        e.preventDefault();
        setIsOpen(prev => !prev);
        if (!isOpen) runAnalysisAndGreet();
      } else if (e.altKey && (e.key === 'v' || e.key === 'V')) {
        e.preventDefault();
        toggleVoice();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [language, analysis, taskPlan, currentStepIndex, isOpen, preferences]);

  const runAnalysisAndGreet = async () => {
    setStatusMessage(I18N[language].analyzing);
    const result = DOMAnalyzer.analyzePage();
    setAnalysis(result);

    const greet = isKannada
      ? `ನಮಸ್ಕಾರ! ನಾನು ಅಲೈ (ALLY). ಈ ಪುಟದಲ್ಲಿ ${result.interactiveCount} ನಮೂನೆ ಕ್ಷೇತ್ರಗಳನ್ನು ಕಂಡುಕೊಂಡಿದ್ದೇನೆ. ನಾನು ನಿಮಗೆ ಹೇಗೆ ಸಹಾಯ ಮಾಡಲಿ?`
      : `Hello! I'm ALLY. I found ${result.interactiveCount} form fields on this page. What would you like to do?`;
    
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

    // 1. Check for NAVIGATION / CORRECTION / WRONG INPUT commands (e.g. "Wrong input", "Go back to date of birth")
    if (taskPlan && taskPlan.steps.length > 0) {
      const nav = matchNavigationCommand(cleanUtterance, taskPlan.steps, currentStepIndex);
      if (nav.isNavigation) {
        let targetIdx = nav.targetStepIndex ?? currentStepIndex;

        // If retrying current or jumping back
        const targetStep = taskPlan.steps[targetIdx];
        if (targetStep) {
          setCurrentStepIndex(targetIdx);
          setShowConfirmModal(false);

          // Clear value in DOM element if retrying
          if (targetStep.elementId) {
            const el = document.querySelector<HTMLElement>(`[data-relay-id="${targetStep.elementId}"]`);
            if (el) {
              if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) {
                el.value = '';
                el.dispatchEvent(new Event('input', { bubbles: true }));
                el.dispatchEvent(new Event('change', { bubbles: true }));
              }
              FormAutomator.highlightElement(el);
              el.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
          }

          const promptText = isKannada
            ? targetStep.kannadaPrompt || `ದಯವಿಟ್ಟು ನಿಮ್ಮ ${targetStep.elementLabel} ತಿಳಿಸಿ.`
            : targetStep.questionPrompt || `Please provide your ${targetStep.elementLabel}.`;

          const feedback = isKannada
            ? `${nav.messageKn || `${targetStep.elementLabel} ಗೆ ಹಿಂತಿರುಗಲಾಗುತ್ತಿದೆ.`} ${promptText}`
            : `${nav.message || `Going back to ${targetStep.elementLabel}.`} ${promptText}`;

          setStatusMessage(feedback);
          await SpeechEngine.speak(feedback, language);
          setTimeout(() => SpeechEngine.startListening(), 400);
          return;
        }
      }
    }

    // 2. If awaiting submission confirmation
    if (showConfirmModal) {
      const lower = cleanUtterance.toLowerCase();
      if (lower.includes('yes') || lower.includes('submit') || lower.includes('ಸಲ್ಲಿಸಿ') || lower.includes('ಹೌದು') || lower.includes('confirm')) {
        await executeFinalSubmission();
      } else if (lower.includes('no') || lower.includes('cancel') || lower.includes('ಬೇಡ') || lower.includes('ನಿಲ್ಲಿಸಿ')) {
        setShowConfirmModal(false);
        const cancelMsg = isKannada ? 'ಸಲ್ಲಿಕೆಯನ್ನು ರದ್ದುಗೊಳಿಸಲಾಗಿದೆ.' : 'Submission cancelled upon your request.';
        setStatusMessage(cancelMsg);
        await SpeechEngine.speak(cancelMsg, language);
      }
      return;
    }

    // 3. If currently guiding a field answer
    if (taskPlan && currentStepIndex < taskPlan.steps.length) {
      const step = taskPlan.steps[currentStepIndex];
      if (step && step.action !== 'confirm_submit') {
        await processFieldAnswer(cleanUtterance, step);
        return;
      }
    }

    // 4. General Intent Understanding
    try {
      const data = await api.ai.understandIntent(cleanUtterance, language, {
        title: document.title,
        url: window.location.href
      });

      if (data.intent === 'switch_language') {
        toggleLanguage();
      } else if (data.intent === 'fill_form') {
        await startFormAutomationFlow();
      } else if (data.intent === 'read_page') {
        if (analysis) AccessibilityCompanion.readPage(analysis, language);
      } else if (data.intent === 'read_headings') {
        if (analysis) AccessibilityCompanion.readHeadings(analysis.headings, language);
      } else if (data.intent === 'explain_page') {
        handleExplainPage();
      } else {
        const resp = isKannada && data.speechResponseKannada ? data.speechResponseKannada : data.speechResponse;
        setStatusMessage(resp);
        await SpeechEngine.speak(resp, language);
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

    try {
      const planData = await api.ai.createTaskPlan(
        'Complete Citizen Service Application',
        window.location.href,
        currentAnalysis.elements,
        profile || {},
        language
      );

      setTaskPlan(planData.taskPlan);
      setCurrentStepIndex(0);

      const announce = isKannada && planData.speechAnnouncementKannada ? planData.speechAnnouncementKannada : planData.speechAnnouncement;
      setStatusMessage(announce);
      await SpeechEngine.speak(announce, language);

      executeTaskStep(planData.taskPlan, 0);
    } catch (e) {
      console.error('Plan creation failed', e);
    }
  };

  const executeTaskStep = async (plan: TaskPlan, index: number) => {
    if (index >= plan.steps.length) return;

    setCurrentStepIndex(index);
    const step = plan.steps[index];

    // If auto-fillable from profile and user hasn't asked to re-answer
    if (step.value && step.action !== 'confirm_submit' && step.status !== 'active') {
      setStatusMessage(`Filling ${step.elementLabel} from saved profile...`);
      await FormAutomator.executeStep(step);
      const ack = isKannada ? `${step.elementLabel} ಭರ್ತಿ ಮಾಡಲಾಗಿದೆ.` : `${step.elementLabel} filled from profile.`;
      setStatusMessage(ack);
      await SpeechEngine.speak(ack, language);

      setTimeout(() => {
        executeTaskStep(plan, index + 1);
      }, 900);
      return;
    }

    // Confirmation step
    if (step.action === 'confirm_submit') {
      setShowConfirmModal(true);
      const q = isKannada ? step.kannadaPrompt || step.questionPrompt! : step.questionPrompt!;
      setStatusMessage(q);
      await SpeechEngine.speak(q, language);
      setTimeout(() => SpeechEngine.startListening(), 400);
      return;
    }

    // Ask user for field
    const prompt = isKannada ? step.kannadaPrompt || step.questionPrompt! : step.questionPrompt!;
    setStatusMessage(`Step ${index + 1}/${plan.steps.length}: ${prompt}`);

    if (step.elementId) {
      const el = document.querySelector<HTMLElement>(`[data-relay-id="${step.elementId}"]`);
      if (el) {
        FormAutomator.highlightElement(el);
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }

    await SpeechEngine.speak(prompt, language);
    setTimeout(() => SpeechEngine.startListening(), 400);
  };

  const processFieldAnswer = async (utterance: string, step: TaskStep) => {
    if (!taskPlan) return;

    // Field validation check
    const validation = validateFieldInput(utterance, step);
    if (!validation.valid) {
      const errPrompt = isKannada
        ? validation.errorMsgKn || 'ನೀವು ನೀಡಿದ ಮಾಹಿತಿ ಸರಿಯಾಗಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೊಮ್ಮೆ ಹೇಳಿ.'
        : validation.errorMsg || 'The input was not recognized. Please say your answer again.';
      
      setStatusMessage(`⚠️ ${errPrompt}`);
      if (step.elementId) {
        const el = document.querySelector<HTMLElement>(`[data-relay-id="${step.elementId}"]`);
        if (el) FormAutomator.highlightElement(el);
      }

      await SpeechEngine.speak(errPrompt, language);
      setTimeout(() => SpeechEngine.startListening(), 400);
      return;
    }

    step.value = validation.formattedValue;
    step.status = 'completed';
    await FormAutomator.executeStep(step);

    const confirmation = isKannada
      ? `${step.elementLabel} ದಾಖಲಿಸಲಾಗಿದೆ.`
      : `${step.elementLabel} set to "${validation.formattedValue}".`;
    
    setStatusMessage(confirmation);
    await SpeechEngine.speak(confirmation, language);

    const nextIdx = currentStepIndex + 1;
    setTimeout(() => {
      executeTaskStep(taskPlan, nextIdx);
    }, 800);
  };

  const executeFinalSubmission = async () => {
    setShowConfirmModal(false);
    const subMsg = isKannada ? 'ನಿಮ್ಮ ಪರವಾಗಿ ಅರ್ಜಿಯನ್ನು ಸಲ್ಲಿಸಲಾಗುತ್ತಿದೆ...' : 'Submitting your application with your explicit consent...';
    setStatusMessage(subMsg);
    await SpeechEngine.speak(subMsg, language);

    const submitBtn = document.getElementById('btn_submit_citizen_application');
    if (submitBtn) submitBtn.click();

    FormAutomator.clearHighlight();

    try {
      await api.tasks.create({
        url: window.location.href,
        pageTitle: document.title,
        goal: 'Income Certificate Application',
        status: 'completed',
        summary: 'Form completed and submitted after explicit user confirmation.'
      });
    } catch (e) {}
  };

  const handleExplainPage = async () => {
    const textSample = document.body.innerText.slice(0, 600);
    try {
      const data = await api.ai.explain(textSample, language);
      const expl = isKannada && data.explanationKannada ? data.explanationKannada : data.simplified;
      setSimplifiedText(expl);
      setStatusMessage(expl);
      await SpeechEngine.speak(expl, language);
    } catch (e) {}
  };

  return (
    <>
      {/* Floating Action Trigger Button */}
      <button
        onClick={() => {
          setIsOpen(!isOpen);
          if (!isOpen) runAnalysisAndGreet();
        }}
        className="fixed bottom-6 right-6 z-50 bg-gradient-to-tr from-emerald-700 to-teal-600 text-white rounded-full px-5 py-3 shadow-2xl flex items-center gap-3 font-bold text-sm border-2 border-white/30 hover:scale-105 transition"
        aria-label="Toggle ALLY Accessibility Assistant"
      >
        <span className="text-xl">🎙️</span>
        <span>{isKannada ? 'ಅಲೈ ಸಹಾಯಕ' : 'ALLY Assistant'}</span>
        <kbd className="bg-white/20 px-2 py-0.5 rounded text-[11px] font-mono">Alt+R</kbd>
      </button>

      {/* Floating Assistant Control Dock */}
      {isOpen && (
        <aside
          role="region"
          aria-label="ALLY Floating Voice Assistant"
          className="fixed bottom-24 right-6 w-96 max-h-[82vh] overflow-y-auto z-50 bg-white rounded-3xl p-6 border border-slate-200 shadow-2xl space-y-4 font-sans text-slate-800"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b pb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-emerald-700 to-teal-600 flex items-center justify-center text-white font-black text-sm shadow-sm">
                A
              </div>
              <div>
                <strong className="text-base font-extrabold text-slate-900 block leading-tight tracking-tight">ALLY</strong>
                <span className="text-[10px] text-emerald-700 font-bold uppercase tracking-wider">
                  The Web, Within Reach
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onClick={toggleLanguage}
                className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 transition"
              >
                {isKannada ? 'ಕನ್ನಡ' : 'EN'}
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 text-lg font-bold"
              >
                ✕
              </button>
            </div>
          </div>

          {/* Status Box with live transcript */}
          <div className={`p-4 rounded-2xl border text-xs leading-relaxed transition ${
            isListening ? 'bg-amber-50 border-amber-300' : 'bg-slate-50 border-slate-200'
          }`}>
            <div className="font-bold mb-1 flex items-center gap-1.5 text-slate-900">
              <span className={`w-2.5 h-2.5 rounded-full ${isListening ? 'bg-rose-500 animate-ping' : 'bg-emerald-500'}`} />
              <span>{isListening ? (isKannada ? 'ಕೇಳಿಸಿಕೊಳ್ಳುತ್ತಿದ್ದೇನೆ... (ಮಾತನಾಡಿ)' : 'Listening... (Speak naturally)') : '📢 Assistant Status'}</span>
            </div>
            <p className="text-slate-700 font-medium">{statusMessage}</p>
            {userTranscript && (
              <p className="text-emerald-800 text-[11px] mt-1 font-semibold">"{userTranscript}"</p>
            )}
          </div>

          {/* Core Action Buttons */}
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={toggleVoice}
              className={`col-span-2 py-3 px-4 rounded-xl text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md transition ${
                isListening ? 'bg-rose-600 hover:bg-rose-700' : 'bg-emerald-700 hover:bg-emerald-800'
              }`}
            >
              {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              <span>{isListening ? (isKannada ? 'ಧ್ವನಿ ನಿಲ್ಲಿಸಿ' : 'Stop Listening') : (isKannada ? 'ಧ್ವನಿ ಪ್ರಾರಂಭಿಸಿ' : 'Start Voice Assistant')}</span>
            </button>

            <button
              onClick={startFormAutomationFlow}
              className="py-2.5 px-3 rounded-xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-700 text-xs font-bold transition flex items-center justify-center gap-1.5"
            >
              <span>✍️</span>
              <span>{isKannada ? 'ಫಾರ್ಮ್ ಭರ್ತಿ ಮಾಡಿ' : 'Fill Form'}</span>
            </button>

            <button
              onClick={() => analysis && AccessibilityCompanion.readPage(analysis, language)}
              className="py-2.5 px-3 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-700 text-xs font-bold transition flex items-center justify-center gap-1.5"
            >
              <span>🔊</span>
              <span>{isKannada ? 'ಪುಟ ಓದಿ' : 'Read Page'}</span>
            </button>

            <button
              onClick={handleExplainPage}
              className="py-2.5 px-3 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-800 text-xs font-bold transition flex items-center justify-center gap-1.5"
            >
              <span>💡</span>
              <span>{isKannada ? 'ವಿವರಿಸಿ' : 'Explain Page'}</span>
            </button>

            <button
              onClick={toggleHighContrast}
              className="py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 text-xs font-bold transition flex items-center justify-center gap-1.5"
            >
              <span>👁️</span>
              <span>{preferences.highContrast ? 'Contrast ON' : 'High Contrast'}</span>
            </button>
          </div>

          {/* Voice Correction Tips */}
          <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200 text-[11px] text-slate-500 space-y-1">
            <span className="font-bold text-slate-700 block">🗣️ Say anytime to fix or change:</span>
            <ul className="list-disc list-inside space-y-0.5 text-slate-600">
              <li>"Wrong input" / "Clear and try again"</li>
              <li>"Go back to Date of Birth" / "Change Name"</li>
              <li>"Go to mobile number" / "Previous field"</li>
            </ul>
          </div>

          {/* Simplified Box if active */}
          {simplifiedText && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-xs text-emerald-900 space-y-1">
              <strong className="block font-bold">💡 Simplified Plain Language:</strong>
              <p>{simplifiedText}</p>
            </div>
          )}

          {/* Explicit User Confirmation Guard */}
          {showConfirmModal && (
            <div className="bg-rose-50 border-2 border-rose-300 rounded-2xl p-4 text-rose-900 text-xs space-y-2">
              <div className="font-extrabold flex items-center gap-1.5 text-sm text-rose-800">
                <AlertTriangle className="w-4 h-4 text-rose-600" />
                <span>{isKannada ? 'ಅಂತಿಮ ಸಲ್ಲಿಕೆ ದೃಢೀಕರಣ' : 'Submission Confirmation Required'}</span>
              </div>
              <p className="text-[11px] text-rose-700 leading-relaxed">
                {isKannada
                  ? 'ಎಲ್ಲಾ ವಿವರಗಳನ್ನು ಪರಿಶೀಲಿಸಲಾಗಿದೆ. ನಿಮ್ಮ ಒಪ್ಪಿಗೆಯ ನಂತರವೇ ಫಾರ್ಮ್ ಸಲ್ಲಿಸಲಾಗುತ್ತದೆ.'
                  : 'ALLY never silently submits forms. Would you like to proceed with submission?'}
              </p>
              <div className="flex gap-2 pt-1">
                <button
                  onClick={executeFinalSubmission}
                  className="flex-1 py-2 px-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow transition"
                >
                  ✓ {isKannada ? 'ಹೌದು, ಸಲ್ಲಿಸಿ' : 'Yes, Submit'}
                </button>
                <button
                  onClick={() => setShowConfirmModal(false)}
                  className="flex-1 py-2 px-3 rounded-xl bg-white border border-slate-300 text-slate-700 font-bold text-xs transition"
                >
                  ✕ {isKannada ? 'ರದ್ದುಮಾಡಿ' : 'Cancel'}
                </button>
              </div>
            </div>
          )}
        </aside>
      )}
    </>
  );
};
