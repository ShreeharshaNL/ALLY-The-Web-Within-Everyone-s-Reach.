import React, { createContext, useContext, useState, useEffect } from 'react';
import { AccessibilityPreferences } from '@relay/shared-types';
import { api } from '../services/api';

interface AccessibilityContextType {
  preferences: AccessibilityPreferences;
  updatePreferences: (updates: Partial<AccessibilityPreferences>) => Promise<void>;
  toggleHighContrast: () => void;
  toggleLargeText: () => void;
  toggleLanguage: () => void;
  speak: (text: string, lang?: 'en-IN' | 'kn-IN') => void;
  isSpeaking: boolean;
}

const DEFAULT_PREFS: AccessibilityPreferences = {
  highContrast: false,
  largeText: false,
  voiceSpeed: 1.0,
  voicePitch: 1.0,
  preferredSpeechLang: 'en-IN',
  autoReadPageOnLoad: false,
  showFocusRing: true,
  focusRingColor: '#f59e0b',
  audioFeedbackEnabled: true,
  keyboardShortcutsEnabled: true
};

const AccessibilityContext = createContext<AccessibilityContextType | undefined>(undefined);

export const AccessibilityProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [preferences, setPreferences] = useState<AccessibilityPreferences>(() => {
    const saved = localStorage.getItem('relay_web_prefs');
    return saved ? JSON.parse(saved) : DEFAULT_PREFS;
  });
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);

  useEffect(() => {
    // Apply classes to body
    if (preferences.highContrast) {
      document.body.classList.add('high-contrast-mode');
    } else {
      document.body.classList.remove('high-contrast-mode');
    }

    if (preferences.largeText) {
      document.body.classList.add('large-text-mode');
    } else {
      document.body.classList.remove('large-text-mode');
    }

    localStorage.setItem('relay_web_prefs', JSON.stringify(preferences));
  }, [preferences]);

  const updatePreferences = async (updates: Partial<AccessibilityPreferences>) => {
    const next = { ...preferences, ...updates };
    setPreferences(next);
    try {
      if (localStorage.getItem('relay_token')) {
        await api.accessibility.update(next);
      }
    } catch (e) {}
  };

  const toggleHighContrast = () => {
    updatePreferences({ highContrast: !preferences.highContrast });
  };

  const toggleLargeText = () => {
    updatePreferences({ largeText: !preferences.largeText });
  };

  const toggleLanguage = () => {
    const next = preferences.preferredSpeechLang === 'kn-IN' ? 'en-IN' : 'kn-IN';
    updatePreferences({ preferredSpeechLang: next });
    speak(next === 'kn-IN' ? 'ಭಾಷೆಯನ್ನು ಕನ್ನಡಕ್ಕೆ ಬದಲಾಯಿಸಲಾಗಿದೆ.' : 'Language switched to English.', next);
  };

  const speak = (text: string, lang?: 'en-IN' | 'kn-IN') => {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const targetLang = lang || preferences.preferredSpeechLang;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = targetLang;
    utterance.rate = preferences.voiceSpeed;
    utterance.pitch = preferences.voicePitch;

    const voices = window.speechSynthesis.getVoices();
    const matchedVoice = voices.find(v => v.lang.includes(targetLang));
    if (matchedVoice) utterance.voice = matchedVoice;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  };

  return (
    <AccessibilityContext.Provider
      value={{
        preferences,
        updatePreferences,
        toggleHighContrast,
        toggleLargeText,
        toggleLanguage,
        speak,
        isSpeaking
      }}
    >
      {children}
    </AccessibilityContext.Provider>
  );
};

export const useAccessibility = () => {
  const context = useContext(AccessibilityContext);
  if (!context) throw new Error('useAccessibility must be used within an AccessibilityProvider');
  return context;
};
