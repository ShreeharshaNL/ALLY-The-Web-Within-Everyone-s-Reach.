import React, { createContext, useContext, useState, useEffect } from 'react';
import { AccessibilityPreferences } from '@relay/shared-types';
import { api } from '../services/api';

export interface ExtendedAccessibilityPreferences extends AccessibilityPreferences {
  theme?: 'dark' | 'light';
  dyslexiaFont?: boolean;
  colorBlindMode?: 'none' | 'protanopia' | 'deuteranopia' | 'tritanopia' | 'achromatopsia';
  voiceVolume?: number;
  soundEffects?: boolean;
}

interface AccessibilityContextType {
  preferences: ExtendedAccessibilityPreferences;
  updatePreferences: (updates: Partial<ExtendedAccessibilityPreferences>) => Promise<void>;
  toggleHighContrast: () => void;
  toggleLargeText: () => void;
  toggleLanguage: () => void;
  toggleTheme: () => void;
  speak: (text: string, lang?: 'en-IN' | 'kn-IN' | 'hi-IN') => void;
  isSpeaking: boolean;
}

const DEFAULT_PREFS: ExtendedAccessibilityPreferences = {
  theme: 'dark',
  highContrast: false,
  largeText: false,
  dyslexiaFont: false,
  colorBlindMode: 'none',
  voiceSpeed: 0.95,
  voicePitch: 1.0,
  voiceVolume: 1.0,
  preferredSpeechLang: 'en-IN',
  autoReadPageOnLoad: false,
  showFocusRing: true,
  focusRingColor: '#10b981',
  audioFeedbackEnabled: true,
  keyboardShortcutsEnabled: true,
  soundEffects: true
};

const AccessibilityContext = createContext<AccessibilityContextType | undefined>(undefined);

export const AccessibilityProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [preferences, setPreferences] = useState<ExtendedAccessibilityPreferences>(() => {
    const saved = localStorage.getItem('ally_accessibility_prefs');
    return saved ? { ...DEFAULT_PREFS, ...JSON.parse(saved) } : DEFAULT_PREFS;
  });
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);

  useEffect(() => {
    // 1. Theme Management (Dark / Light)
    if (preferences.theme === 'light') {
      document.documentElement.classList.remove('dark');
      document.documentElement.classList.add('light');
    } else {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
    }

    // 2. High Contrast
    if (preferences.highContrast) {
      document.body.classList.add('high-contrast-mode');
    } else {
      document.body.classList.remove('high-contrast-mode');
    }

    // 3. Large Text Scaling
    if (preferences.largeText) {
      document.body.classList.add('large-text-mode');
    } else {
      document.body.classList.remove('large-text-mode');
    }

    // 4. Dyslexia-Friendly Font
    if (preferences.dyslexiaFont) {
      document.body.classList.add('dyslexia-font-mode');
    } else {
      document.body.classList.remove('dyslexia-font-mode');
    }

    // 5. Color Blind Mode Filters
    document.body.classList.remove('cb-protanopia', 'cb-deuteranopia', 'cb-tritanopia', 'cb-achromatopsia');
    if (preferences.colorBlindMode && preferences.colorBlindMode !== 'none') {
      document.body.classList.add(`cb-${preferences.colorBlindMode}`);
    }

    localStorage.setItem('ally_accessibility_prefs', JSON.stringify(preferences));
  }, [preferences]);

  const updatePreferences = async (updates: Partial<ExtendedAccessibilityPreferences>) => {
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

  const toggleTheme = () => {
    const next = preferences.theme === 'light' ? 'dark' : 'light';
    updatePreferences({ theme: next });
  };

  const toggleLanguage = () => {
    const next = preferences.preferredSpeechLang === 'kn-IN' ? 'en-IN' : 'kn-IN';
    updatePreferences({ preferredSpeechLang: next });
    speak(next === 'kn-IN' ? 'ಭಾಷೆಯನ್ನು ಕನ್ನಡಕ್ಕೆ ಬದಲಾಯಿಸಲಾಗಿದೆ.' : 'Language switched to English.', next);
  };

  const speak = (text: string, lang?: 'en-IN' | 'kn-IN' | 'hi-IN') => {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const targetLang = lang || preferences.preferredSpeechLang || 'en-IN';
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = targetLang;
    utterance.rate = preferences.voiceSpeed || 0.95;
    utterance.pitch = preferences.voicePitch || 1.0;
    utterance.volume = preferences.voiceVolume || 1.0;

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
        toggleTheme,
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
