import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useAccessibility } from '../../context/AccessibilityContext';
import { useAuth } from '../../context/AuthContext';
import { DOMAnalyzer } from '@relay/extension/src/analyzer/dom_analyzer';
import { FormAutomator } from '@relay/extension/src/automation/form_automator';
import { SpeechEngine } from '@relay/extension/src/speech/speech_engine';
import { AccessibilityCompanion } from '@relay/extension/src/accessibility/companion';
import { api } from '../../services/api';
import {
  I18N,
  normalizeDate,
  normalizeIndianPhone,
  parseSpokenNumber,
  matchNavigationCommand,
  validateFieldInput,
} from '@relay/shared-utils';
import {
  Mic, MicOff, Volume2, Sparkles, Check, ArrowRight,
  Shield, Globe, Eye, X, AlertTriangle, RotateCcw,
  PhoneCall, Bot
} from 'lucide-react';
import { PageAnalysisResult, TaskPlan, TaskStep } from '@relay/shared-types';

function elementIsAlreadyFilled(elementId: string): boolean {
  const el = document.querySelector<HTMLElement>(`[data-relay-id="${elementId}"]`);
  if (!el) return false;
  if (el instanceof HTMLInputElement) {
    if (el.type === 'checkbox') return el.checked;
    if (el.type === 'radio') {
      const group = document.querySelectorAll<HTMLInputElement>(`input[name="${el.name}"]`);
      return Array.from(group).some(r => r.checked);
    }
    return el.value.trim().length > 0;
  }
  if (el instanceof HTMLSelectElement) return el.value !== '' && el.value !== undefined;
  if (el instanceof HTMLTextAreaElement) return el.value.trim().length > 0;
  return false;
}

function tryPageNavigation(utterance: string): boolean {
  const lower = utterance.toLowerCase();
  if (/\b(submit|send|apply|ಸಲ್ಲಿಸಿ|submit\s*application)\b/.test(lower)) {
    const btn =
      document.getElementById('btn_submit_citizen_application') ||
      document.querySelector<HTMLButtonElement>('button[type="submit"]');
    if (btn) { btn.click(); return true; }
  }
  if (/\b(go\s*back|back|previous\s*page|ಹಿಂದೆ|ಹಿಂದಿನ)\b/.test(lower)) {
    window.history.back();
    return true;
  }
  if (/\b(go\s*forward|forward|next\s*page|ಮುಂದೆ)\b/.test(lower)) {
    window.history.forward();
    return true;
  }
  if (/\b(scroll\s*up|ಮೇಲೆ\s*ಸ್ಕ್ರಾಲ್)\b/.test(lower)) {
    window.scrollBy({ top: -300, behavior: 'smooth' });
    return true;
  }
  if (/\b(scroll\s*down|ಕೆಳಗೆ\s*ಸ್ಕ್ರಾಲ್)\b/.test(lower)) {
    window.scrollBy({ top: 300, behavior: 'smooth' });
    return true;
  }
  const clickMatch = lower.match(/\bclick\s+(?:on\s+)?(.+)$/) ||
                     lower.match(/\bpress\s+(?:the\s+)?(.+?)(?:\s+button)?$/);
  if (clickMatch) {
    const target = clickMatch[1].trim();
    const allClickable = document.querySelectorAll<HTMLElement>('button, a, [role="button"]');
    for (const el of Array.from(allClickable)) {
      if (el.innerText && el.innerText.toLowerCase().includes(target)) {
        el.click();
        return true;
      }
    }
  }
  return false;
}

export const DemoRelayAssistant: React.FC = () => {
  const { profile } = useAuth();
  const { preferences, toggleHighContrast, toggleLanguage, speak } = useAccessibility();
  const isKannada = preferences.preferredSpeechLang === 'kn-IN';
  const language = isKannada ? 'kn-IN' : 'en-IN';

  const [isOpen, setIsOpen] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [statusMessage, setStatusMessage] = useState(
    'ALLY Assistant ready. Press Alt+R or click mic.'
  );
  const [userTranscript, setUserTranscript] = useState('');
  const [analysis, setAnalysis] = useState<PageAnalysisResult | null>(null);
  const [taskPlan, setTaskPlan] = useState<TaskPlan | null>(null);
  const [currentStepIndex, setCurrentStepIndex] = useState<number>(0);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [simplifiedText, setSimplifiedText] = useState<string | null>(null);

  const [assistantMode, setAssistantMode] = useState<'voice' | 'chat'>('voice');
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState<{ sender: 'user' | 'assistant'; text: string; timestamp: string }[]>(() => {
    try {
      const saved = localStorage.getItem('relay_chat_history');
      return saved ? JSON.parse(saved) : [
        { sender: 'assistant', text: 'Hello! I am ALLY, your accessibility assistant. How can I help you today?', timestamp: new Date().toLocaleTimeString() }
      ];
    } catch {
      return [
        { sender: 'assistant', text: 'Hello! I am ALLY, your accessibility assistant. How can I help you today?', timestamp: new Date().toLocaleTimeString() }
      ];
    }
  });

  useEffect(() => {
    localStorage.setItem('relay_chat_history', JSON.stringify(chatMessages));
  }, [chatMessages]);

  const handleChatSend = async (textToSend?: string) => {
    const query = textToSend || chatInput;
    if (!query.trim()) return;

    const userMsg = { sender: 'user' as const, text: query, timestamp: new Date().toLocaleTimeString() };
    setChatMessages(prev => [...prev, userMsg]);
    setChatInput('');

    // Add immediate placeholder for assistant response
    setChatMessages(prev => [...prev, { sender: 'assistant', text: 'Thinking...', timestamp: new Date().toLocaleTimeString() }]);

    const faqAnswers: Record<string, string> = {
      'help': 'I can help you fill the form, explain statutory guidelines, or translate terms. Say "fill form" to start autofill.',
      'fill': 'To fill the form, click the "Fill Form" button or upload your Aadhaar/PAN Card.',
      'document': 'You can upload your Aadhaar or PAN card using the Quick Document Autofill box at the top of the form.',
      'contact': 'For support, call the toll-free number at 1800-425-0000 or click the Escalate button.',
    };

    const matchKey = Object.keys(faqAnswers).find(key => query.toLowerCase().includes(key));
    const finalAnswer = matchKey ? faqAnswers[matchKey] : "I'm processing your request. If you need urgent assistance, you can click the 'Escalate' button.";

    setTimeout(() => {
      setChatMessages(prev => {
        const copy = [...prev];
        const last = copy[copy.length - 1];
        if (last && last.sender === 'assistant') {
          last.text = finalAnswer;
        }
        return copy;
      });
    }, 800);
  };

  const taskPlanRef = useRef<TaskPlan | null>(null);
  const currentStepIndexRef = useRef<number>(0);
  const showConfirmRef = useRef<boolean>(false);
  const analysisRef = useRef<PageAnalysisResult | null>(null);
  const isOpenRef = useRef<boolean>(true);

  taskPlanRef.current = taskPlan;
  currentStepIndexRef.current = currentStepIndex;
  showConfirmRef.current = showConfirmModal;
  analysisRef.current = analysis;
  isOpenRef.current = isOpen;

  const closeAssistant = useCallback(() => {
    SpeechEngine.stopSpeaking();
    SpeechEngine.stopListening();
    FormAutomator.clearHighlight();
    setIsOpen(false);
    setIsListening(false);
    setIsSpeaking(false);
    setTaskPlan(null);
    setCurrentStepIndex(0);
    setShowConfirmModal(false);
  }, []);

  const runAnalysisAndGreet = useCallback(async () => {
    setStatusMessage(I18N[language]?.analyzing || 'Analyzing page…');
    const result = DOMAnalyzer.analyzePage();
    setAnalysis(result);

    const greet = isKannada
      ? `ನಮಸ್ಕಾರ! ನಾನು ಅಲೈ. ಈ ಪುಟದಲ್ಲಿ ${result.interactiveCount} ನಮೂನೆ ಕ್ಷೇತ್ರಗಳನ್ನು ಕಂಡುಕೊಂಡಿದ್ದೇನೆ. ಫಾರ್ಮ್ ಭರ್ತಿ ಮಾಡಲು "ಫಾರ್ಮ್ ಭರ್ತಿ" ಎನ್ನಿ.`
      : `Hello! I'm ALLY. I found ${result.interactiveCount} form fields on this page. Say "fill form" to get started, or ask me anything.`;

    setStatusMessage(result.summary);
    setIsSpeaking(true);
    await SpeechEngine.speak(greet, language);
    setIsSpeaking(false);

    setTimeout(() => {
      if (isOpenRef.current) SpeechEngine.startListening();
    }, 300);
  }, [isKannada, language]);

  const handleBargeIn = useCallback(() => {
    if (SpeechEngine['isSpeaking']) {
      SpeechEngine.stopSpeaking();
      setIsSpeaking(false);
    }
  }, []);

  useEffect(() => {
    SpeechEngine.setLanguage(language);
    SpeechEngine.setRate(preferences.voiceSpeed || 0.92);

    SpeechEngine.initSTT(
      (transcript, isFinal) => {
        handleBargeIn();
        setUserTranscript(transcript);
        if (isFinal) {
          handleUserUtterance(transcript);
        }
      },
      (_err) => {
        setIsListening(false);
      },
      (listening) => setIsListening(listening)
    );

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.altKey && (e.key === 'r' || e.key === 'R')) {
        e.preventDefault();
        if (isOpenRef.current) {
          closeAssistant();
        } else {
          setIsOpen(true);
          runAnalysisAndGreet();
        }
      } else if (e.altKey && (e.key === 'v' || e.key === 'V')) {
        e.preventDefault();
        toggleVoice();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [language, preferences.voiceSpeed]);

  const toggleVoice = () => {
    if (isListening) {
      SpeechEngine.stopListening();
    } else {
      SpeechEngine.startListening();
    }
  };

  const handleUserUtterance = async (utterance: string) => {
    const clean = utterance.trim();
    if (!clean) return;
    setStatusMessage(`Heard: "${clean}"`);
    setUserTranscript('');

    const navigated = tryPageNavigation(clean);
    if (navigated) {
      const ack = isKannada ? 'ಮಾಡಲಾಗಿದೆ.' : 'Done.';
      setStatusMessage(ack);
      setIsSpeaking(true);
      await SpeechEngine.speak(ack, language);
      setIsSpeaking(false);
      setTimeout(() => { if (isOpenRef.current) SpeechEngine.startListening(); }, 300);
      return;
    }

    const plan = taskPlanRef.current;
    const stepIdx = currentStepIndexRef.current;
    if (plan && plan.steps.length > 0) {
      const nav = matchNavigationCommand(clean, plan.steps, stepIdx);
      if (nav.isNavigation) {
        const targetIdx = nav.targetStepIndex ?? stepIdx;
        const targetStep = plan.steps[targetIdx];
        if (targetStep) {
          setCurrentStepIndex(targetIdx);
          setShowConfirmModal(false);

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
          setIsSpeaking(true);
          await SpeechEngine.speak(feedback, language);
          setIsSpeaking(false);
          setTimeout(() => { if (isOpenRef.current) SpeechEngine.startListening(); }, 300);
          return;
        }
      }
    }

    if (showConfirmRef.current) {
      const lower = clean.toLowerCase();
      if (/\b(yes|submit|ಸಲ್ಲಿಸಿ|ಹೌದು|confirm|ok|okay|proceed)\b/.test(lower)) {
        await executeFinalSubmission();
      } else if (/\b(no|cancel|ಬೇಡ|ನಿಲ್ಲಿಸಿ|stop)\b/.test(lower)) {
        setShowConfirmModal(false);
        const cancelMsg = isKannada
          ? 'ಸಲ್ಲಿಕೆಯನ್ನು ರದ್ದುಗೊಳಿಸಲಾಗಿದೆ.'
          : 'Submission cancelled. I will keep listening.';
        setStatusMessage(cancelMsg);
        setIsSpeaking(true);
        await SpeechEngine.speak(cancelMsg, language);
        setIsSpeaking(false);
        setTimeout(() => { if (isOpenRef.current) SpeechEngine.startListening(); }, 300);
      }
      return;
    }

    if (plan && stepIdx < plan.steps.length) {
      const step = plan.steps[stepIdx];
      if (step && step.action !== 'confirm_submit') {
        await processFieldAnswer(clean, step);
        return;
      }
    }

    try {
      const data = await api.ai.understandIntent(clean, language, {
        title: document.title,
        url: window.location.href,
      });

      if (data.intent === 'switch_language') {
        toggleLanguage();
        setTimeout(() => { if (isOpenRef.current) SpeechEngine.startListening(); }, 800);
      } else if (data.intent === 'fill_form') {
        await startFormAutomationFlow();
      } else if (data.intent === 'read_page') {
        const a = analysisRef.current || DOMAnalyzer.analyzePage();
        setAnalysis(a);
        setIsSpeaking(true);
        AccessibilityCompanion.readPage(a, language);
        setIsSpeaking(false);
        setTimeout(() => { if (isOpenRef.current) SpeechEngine.startListening(); }, 300);
      } else if (data.intent === 'read_headings') {
        const a = analysisRef.current || DOMAnalyzer.analyzePage();
        setAnalysis(a);
        setIsSpeaking(true);
        AccessibilityCompanion.readHeadings(a.headings, language);
        setIsSpeaking(false);
        setTimeout(() => { if (isOpenRef.current) SpeechEngine.startListening(); }, 300);
      } else if (data.intent === 'explain_page') {
        await handleExplainPage();
      } else if (data.intent === 'stop' || data.intent === 'close') {
        closeAssistant();
      } else if (data.intent === 'high_contrast') {
        toggleHighContrast();
        const msg = isKannada ? 'ಹೈ ಕಾಂಟ್ರಾಸ್ಟ್ ಬದಲಾಯಿಸಲಾಗಿದೆ.' : 'High contrast toggled.';
        setIsSpeaking(true);
        await SpeechEngine.speak(msg, language);
        setIsSpeaking(false);
        setTimeout(() => { if (isOpenRef.current) SpeechEngine.startListening(); }, 300);
      } else if (data.intent === 'navigate_back') {
        window.history.back();
        const msg = isKannada ? 'ಹಿಂದಿನ ಪುಟಕ್ಕೆ ಹೋಗುತ್ತಿದ್ದೇನೆ.' : 'Going back.';
        setIsSpeaking(true);
        await SpeechEngine.speak(msg, language);
        setIsSpeaking(false);
      } else if (data.intent === 'navigate_submit') {
        const btn =
          document.getElementById('btn_submit_citizen_application') ||
          document.querySelector<HTMLButtonElement>('button[type="submit"]');
        if (btn) {
          const msg = isKannada ? 'ಫಾರ್ಮ್ ಸಲ್ಲಿಸಲಾಗುತ್ತಿದೆ...' : 'Submitting the form…';
          setIsSpeaking(true);
          await SpeechEngine.speak(msg, language);
          setIsSpeaking(false);
          btn.click();
        }
      } else {
        const resp = (isKannada && data.speechResponseKannada)
          ? data.speechResponseKannada
          : data.speechResponse;
        setStatusMessage(resp);
        setIsSpeaking(true);
        await SpeechEngine.speak(resp, language);
        setIsSpeaking(false);
        setTimeout(() => { if (isOpenRef.current) SpeechEngine.startListening(); }, 300);
      }
    } catch (_e) {
      const lower = clean.toLowerCase();
      if (lower.includes('fill') || lower.includes('ಭರ್ತಿ')) {
        await startFormAutomationFlow();
      } else if (lower.includes('read') || lower.includes('ಓದು')) {
        const a = analysisRef.current || DOMAnalyzer.analyzePage();
        setAnalysis(a);
        AccessibilityCompanion.readPage(a, language);
        setTimeout(() => { if (isOpenRef.current) SpeechEngine.startListening(); }, 300);
      } else if (lower.includes('explain') || lower.includes('ವಿವರಿಸಿ')) {
        await handleExplainPage();
      } else if (lower.includes('back') || lower.includes('ಹಿಂದೆ')) {
        window.history.back();
      } else if (lower.includes('submit') || lower.includes('ಸಲ್ಲಿಸಿ')) {
        const btn = document.getElementById('btn_submit_citizen_application') ||
                    document.querySelector<HTMLButtonElement>('button[type="submit"]');
        if (btn) btn.click();
      } else {
        setTimeout(() => { if (isOpenRef.current) SpeechEngine.startListening(); }, 300);
      }
    }
  };

  const startFormAutomationFlow = async () => {
    const freshAnalysis = DOMAnalyzer.analyzePage();
    setAnalysis(freshAnalysis);

    try {
      const planData = await api.ai.createTaskPlan(
        'Complete Citizen Service Application',
        window.location.href,
        freshAnalysis.elements,
        profile || {},
        language
      );

      setTaskPlan(planData.taskPlan);
      setCurrentStepIndex(0);

      const announce = (isKannada && planData.speechAnnouncementKannada)
        ? planData.speechAnnouncementKannada
        : planData.speechAnnouncement;

      setStatusMessage(announce);
      setIsSpeaking(true);
      await SpeechEngine.speak(announce, language);
      setIsSpeaking(false);

      executeTaskStep(planData.taskPlan, 0);
    } catch (e) {
      const errMsg = isKannada
        ? 'ಯೋಜನೆ ರಚಿಸಲು ವಿಫಲವಾಗಿದೆ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.'
        : 'Could not create a form plan. Please try again.';
      setStatusMessage(errMsg);
      setIsSpeaking(true);
      await SpeechEngine.speak(errMsg, language);
      setIsSpeaking(false);
      setTimeout(() => { if (isOpenRef.current) SpeechEngine.startListening(); }, 300);
    }
  };

  const executeTaskStep = async (plan: TaskPlan, index: number) => {
    if (!isOpenRef.current) return;
    if (index >= plan.steps.length) return;

    setCurrentStepIndex(index);
    const step = plan.steps[index];

    if (step.elementId && elementIsAlreadyFilled(step.elementId)) {
      const skipMsg = isKannada
        ? `${step.elementLabel} ಈಗಾಗಲೇ ಭರ್ತಿ ಮಾಡಲಾಗಿದೆ. ಮುಂದಿನ ಕ್ಷೇತ್ರಕ್ಕೆ ಹೋಗುತ್ತಿದ್ದೇನೆ.`
        : `${step.elementLabel} is already filled. Moving to the next field.`;
      setStatusMessage(skipMsg);
      setIsSpeaking(true);
      await SpeechEngine.speak(skipMsg, language);
      setIsSpeaking(false);
      setTimeout(() => executeTaskStep(plan, index + 1), 600);
      return;
    }

    if (step.value && step.action !== 'confirm_submit' && step.status !== 'active') {
      const fillMsg = isKannada
        ? `${step.elementLabel} ಪ್ರೊಫೈಲ್‌ನಿಂದ ಭರ್ತಿ ಮಾಡಲಾಗಿದೆ.`
        : `${step.elementLabel} filled from profile.`;
      setStatusMessage(fillMsg);
      await FormAutomator.executeStep(step);
      setIsSpeaking(true);
      await SpeechEngine.speak(fillMsg, language);
      setIsSpeaking(false);
      setTimeout(() => executeTaskStep(plan, index + 1), 700);
      return;
    }

    if (step.action === 'confirm_submit') {
      setShowConfirmModal(true);
      const q = isKannada ? (step.kannadaPrompt || step.questionPrompt!) : step.questionPrompt!;
      setStatusMessage(q);
      setIsSpeaking(true);
      await SpeechEngine.speak(q, language);
      setIsSpeaking(false);
      setTimeout(() => { if (isOpenRef.current) SpeechEngine.startListening(); }, 300);
      return;
    }

    const prompt = isKannada ? (step.kannadaPrompt || step.questionPrompt!) : step.questionPrompt!;
    setStatusMessage(`Step ${index + 1}/${plan.steps.length}: ${prompt}`);

    if (step.elementId) {
      const el = document.querySelector<HTMLElement>(`[data-relay-id="${step.elementId}"]`);
      if (el) {
        FormAutomator.highlightElement(el);
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }

    setIsSpeaking(true);
    await SpeechEngine.speak(prompt, language);
    setIsSpeaking(false);
    setTimeout(() => { if (isOpenRef.current) SpeechEngine.startListening(); }, 300);
  };

  const processFieldAnswer = async (utterance: string, step: TaskStep) => {
    const plan = taskPlanRef.current;
    if (!plan) return;

    const validation = validateFieldInput(utterance, step);
    if (!validation.valid) {
      const errPrompt = isKannada
        ? (validation.errorMsgKn || 'ನೀವು ನೀಡಿದ ಮಾಹಿತಿ ಸರಿಯಾಗಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೊಮ್ಮೆ ಹೇಳಿ.')
        : (validation.errorMsg || 'The input was not recognized. Please say your answer again.');

      setStatusMessage(`⚠️ ${errPrompt}`);
      if (step.elementId) {
        const el = document.querySelector<HTMLElement>(`[data-relay-id="${step.elementId}"]`);
        if (el) FormAutomator.highlightElement(el);
      }
      setIsSpeaking(true);
      await SpeechEngine.speak(errPrompt, language);
      setIsSpeaking(false);
      setTimeout(() => { if (isOpenRef.current) SpeechEngine.startListening(); }, 300);
      return;
    }

    step.value = validation.formattedValue;
    step.status = 'completed';
    await FormAutomator.executeStep(step);

    const confirmation = isKannada
      ? `${step.elementLabel} ದಾಖಲಿಸಲಾಗಿದೆ.`
      : `${step.elementLabel} set to "${validation.formattedValue}".`;

    setStatusMessage(confirmation);
    setIsSpeaking(true);
    await SpeechEngine.speak(confirmation, language);
    setIsSpeaking(false);

    const nextIdx = currentStepIndexRef.current + 1;
    setTimeout(() => executeTaskStep(plan, nextIdx), 600);
  };

  const executeFinalSubmission = async () => {
    setShowConfirmModal(false);
    const subMsg = isKannada
      ? 'ನಿಮ್ಮ ಪರವಾಗಿ ಅರ್ಜಿಯನ್ನು ಸಲ್ಲಿಸಲಾಗುತ್ತಿದೆ...'
      : 'Submitting your application with your explicit consent…';
    setStatusMessage(subMsg);
    setIsSpeaking(true);
    await SpeechEngine.speak(subMsg, language);
    setIsSpeaking(false);

    const submitBtn = document.getElementById('btn_submit_citizen_application');
    if (submitBtn) submitBtn.click();

    FormAutomator.clearHighlight();

    try {
      await api.tasks.create({
        url: window.location.href,
        pageTitle: document.title,
        goal: 'Income Certificate Application',
        status: 'completed',
        summary: 'Form completed and submitted after explicit user confirmation.',
      });
    } catch (_e) {}
  };

  const handleExplainPage = async () => {
    const textSample = document.body.innerText.slice(0, 600);
    try {
      const data = await api.ai.explain(textSample, language);
      const expl = (isKannada && data.explanationKannada) ? data.explanationKannada : data.simplified;
      setSimplifiedText(expl);
      setStatusMessage(expl);
      setIsSpeaking(true);
      await SpeechEngine.speak(expl, language);
      setIsSpeaking(false);
    } catch (_e) {}
    setTimeout(() => { if (isOpenRef.current) SpeechEngine.startListening(); }, 300);
  };

  return (
    <>
      {/* Floating trigger button (Positioned on bottom-left) */}
      <button
        onClick={() => {
          if (isOpen) {
            closeAssistant();
          } else {
            setIsOpen(true);
            runAnalysisAndGreet();
          }
        }}
        className="fixed bottom-6 left-6 z-50 bg-gradient-to-tr from-emerald-700 to-teal-600 text-white rounded-full px-5 py-3 shadow-2xl flex items-center gap-3 font-bold text-sm border-2 border-white/30 hover:scale-105 transition"
        aria-label="Toggle ALLY Accessibility Assistant"
      >
        <span className="text-xl">🎙️</span>
        <span>{isKannada ? 'ಅಲೈ ಸಹಾಯಕ' : 'ALLY Assistant'}</span>
        <kbd className="bg-white/20 px-2 py-0.5 rounded text-[11px] font-mono">Alt+R</kbd>
      </button>

      {/* Assistant panel */}
      {isOpen && (
        <aside
          role="region"
          aria-label="ALLY Floating Voice Assistant"
          className="fixed bottom-24 left-6 w-96 max-h-[82vh] overflow-y-auto z-50 bg-white rounded-3xl p-6 border border-slate-200 shadow-2xl space-y-4 font-sans text-slate-800"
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
                onClick={closeAssistant}
                className="p-1 text-slate-400 hover:text-slate-600 text-lg font-bold"
                aria-label="Close ALLY Assistant"
              >
                ✕
              </button>
            </div>
          </div>

          {/* Mode Switcher */}
          <div className="flex bg-slate-100 p-1 rounded-xl">
            <button
              onClick={() => setAssistantMode('voice')}
              className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition ${
                assistantMode === 'voice' ? 'bg-white shadow-sm text-slate-800' : 'text-slate-500'
              }`}
            >
              🎙️ Voice Mode
            </button>
            <button
              onClick={() => setAssistantMode('chat')}
              className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition ${
                assistantMode === 'chat' ? 'bg-white shadow-sm text-slate-800' : 'text-slate-500'
              }`}
            >
              💬 Chat Mode
            </button>
          </div>

          {assistantMode === 'voice' ? (
            <>
              {/* Voice Assistant Controls */}
              {/* Status / live transcript */}
              <div className={`p-4 rounded-2xl border text-xs leading-relaxed transition ${
                isListening ? 'bg-amber-50 border-amber-300' :
                isSpeaking ? 'bg-sky-50 border-sky-200' :
                'bg-slate-50 border-slate-200'
              }`}>
                <div className="font-bold mb-1 flex items-center gap-1.5 text-slate-900">
                  <span className={`w-2.5 h-2.5 rounded-full ${
                    isListening ? 'bg-rose-500 animate-ping' :
                    isSpeaking ? 'bg-sky-500 animate-pulse' :
                    'bg-emerald-500'
                  }`} />
                  <span>
                    {isListening
                      ? (isKannada ? 'ಕೇಳಿಸಿಕೊಳ್ಳುತ್ತಿದ್ದೇನೆ... (ಮಾತನಾಡಿ)' : 'Listening… (speak naturally or interrupt me)')
                      : isSpeaking
                      ? (isKannada ? 'ಮಾತನಾಡುತ್ತಿದ್ದೇನೆ...' : 'Speaking… (interrupt me anytime)')
                      : '📢 Assistant Status'}
                  </span>
                </div>
                <p className="text-slate-700 font-medium">{statusMessage}</p>
                {userTranscript && (
                  <p className="text-emerald-800 text-[11px] mt-1 font-semibold">"{userTranscript}"</p>
                )}
              </div>

              {/* Core action buttons */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={toggleVoice}
                  className={`col-span-2 py-3 px-4 rounded-xl text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md transition ${
                    isListening ? 'bg-rose-600 hover:bg-rose-700' : 'bg-emerald-700 hover:bg-emerald-800'
                  }`}
                >
                  {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                  <span>
                    {isListening
                      ? (isKannada ? 'ಧ್ವನಿ ನಿಲ್ಲಿಸಿ' : 'Stop Listening')
                      : (isKannada ? 'ಧ್ವನಿ ಪ್ರಾರಂಭಿಸಿ' : 'Start Listening')}
                  </span>
                </button>

                <button
                  onClick={startFormAutomationFlow}
                  className="py-2.5 px-3 rounded-xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-700 text-xs font-bold transition flex items-center justify-center gap-1.5"
                >
                  <span>✍️</span>
                  <span>{isKannada ? 'ಫಾರ್ಮ್ ಭರ್ತಿ ಮಾಡಿ' : 'Fill Form'}</span>
                </button>

                <button
                  onClick={() => {
                    const a = analysis || DOMAnalyzer.analyzePage();
                    setAnalysis(a);
                    AccessibilityCompanion.readPage(a, language);
                  }}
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

                {/* Navigation shortcuts */}
                <button
                  onClick={() => window.history.back()}
                  className="py-2.5 px-3 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 text-xs font-bold transition flex items-center justify-center gap-1.5"
                >
                  <span>⬅️</span>
                  <span>{isKannada ? 'ಹಿಂದೆ ಹೋಗಿ' : 'Go Back'}</span>
                </button>

                <button
                  onClick={() => {
                    const btn = document.getElementById('btn_submit_citizen_application') ||
                                document.querySelector<HTMLButtonElement>('button[type="submit"]');
                    if (btn) btn.click();
                  }}
                  className="py-2.5 px-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 text-xs font-bold transition flex items-center justify-center gap-1.5"
                >
                  <span>✅</span>
                  <span>{isKannada ? 'ಫಾರ್ಮ್ ಸಲ್ಲಿಸಿ' : 'Submit Form'}</span>
                </button>
              </div>

              {/* Voice tips */}
              <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200 text-[11px] text-slate-500 space-y-1">
                <span className="font-bold text-slate-700 block">🗣️ You can say at any time:</span>
                <ul className="list-disc list-inside space-y-0.5 text-slate-600">
                  <li>"Fill form" / "ಫಾರ್ಮ್ ಭರ್ತಿ ಮಾಡಿ"</li>
                  <li>"Go back" / "Submit" / "Read page"</li>
                  <li>"Wrong input" / "Go back to Mobile Number"</li>
                  <li>"Explain this page" / "Switch to Kannada"</li>
                  <li>Interrupt me while I'm speaking — I'll stop and listen</li>
                </ul>
              </div>

              {/* Simplified explanation */}
              {simplifiedText && (
                <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-xs text-emerald-900 space-y-1">
                  <strong className="block font-bold">💡 Simplified:</strong>
                  <p>{simplifiedText}</p>
                </div>
              )}

              {/* Submission confirmation guard */}
              {showConfirmModal && (
                <div className="bg-rose-50 border-2 border-rose-300 rounded-2xl p-4 text-rose-900 text-xs space-y-2">
                  <div className="font-extrabold flex items-center gap-1.5 text-sm text-rose-800">
                    <AlertTriangle className="w-4 h-4 text-rose-600" />
                    <span>{isKannada ? 'ಅಂತಿಮ ಸಲ್ಲಿಕೆ ದೃಢೀಕರಣ' : 'Submission Confirmation Required'}</span>
                  </div>
                  <p className="text-[11px] text-rose-700 leading-relaxed">
                    {isKannada
                      ? 'ಎಲ್ಲಾ ವಿವರಗಳನ್ನು ಪರಿಶೀಲಿಸಲಾಗಿದೆ. ನಿಮ್ಮ ಒಪ್ಪಿಗೆಯ ನಂತರವೇ ಫಾರ್ಮ್ ಸಲ್ಲಿಸಲಾಗುತ್ತದೆ.'
                      : 'ALLY never silently submits forms. Would you like to proceed? Say "yes" or "no".'}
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
            </>
          ) : (
            <>
              {/* Chat Panel */}
              <div className="flex flex-col h-80 border border-slate-100 rounded-2xl overflow-hidden bg-slate-50">
                {/* Messages body */}
                <div className="flex-1 p-3 overflow-y-auto space-y-3">
                  {chatMessages.map((msg, i) => (
                    <div
                      key={i}
                      className={`flex flex-col max-w-[80%] ${
                        msg.sender === 'user' ? 'ml-auto items-end' : 'mr-auto items-start'
                      }`}
                    >
                      <div
                        className={`p-3 rounded-2xl text-xs font-medium leading-relaxed shadow-sm ${
                          msg.sender === 'user'
                            ? 'bg-emerald-700 text-white rounded-br-none'
                            : 'bg-white text-slate-800 rounded-bl-none border border-slate-200'
                        }`}
                      >
                        {msg.text}
                      </div>
                      <span className="text-[9px] text-slate-400 mt-1 px-1">{msg.timestamp}</span>
                    </div>
                  ))}
                </div>

                {/* Input field & action */}
                <div className="p-2 bg-white border-t border-slate-100 flex gap-1.5 items-center">
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleChatSend();
                    }}
                    placeholder="Ask me anything..."
                    className="flex-1 px-3 py-1.5 border border-slate-200 rounded-xl text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                  />
                  <button
                    onClick={() => handleChatSend()}
                    className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-xl transition"
                  >
                    Send
                  </button>
                </div>
              </div>

              {/* FAQ Escalation Box */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex items-center justify-between">
                <div className="space-y-0.5 text-left">
                  <span className="text-[10px] font-bold text-slate-700 block">Stuck or need a human?</span>
                  <span className="text-[9px] text-slate-500 block">Escalate query with complete form context.</span>
                </div>
                <button
                  onClick={() => {
                    alert("Escalating session context to a support officer. A representative will connect shortly.");
                  }}
                  className="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-white text-[10px] font-bold rounded-lg transition shadow-sm whitespace-nowrap"
                >
                  Escalate
                </button>
              </div>
            </>
          )}
        </aside>
      )}
    </>
  );
};
