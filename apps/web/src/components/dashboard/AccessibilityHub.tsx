import React, { useState } from 'react';
import { useAccessibility } from '../../context/AccessibilityContext';
import { Eye, Volume2, Globe, Sliders, Sparkles, Check, Play, Keyboard } from 'lucide-react';

export const AccessibilityHub: React.FC = () => {
  const { preferences, updatePreferences, toggleHighContrast, toggleLargeText, speak, isSpeaking } = useAccessibility();
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSpeechRateChange = (rate: number) => {
    updatePreferences({ voiceSpeed: rate });
  };

  const handleLanguageChange = (lang: 'en-IN' | 'kn-IN' | 'hi-IN') => {
    updatePreferences({ preferredSpeechLang: lang });
    const msg = lang === 'kn-IN' ? 'ಭಾಷೆಯನ್ನು ಕನ್ನಡಕ್ಕೆ ಹೊಂದಿಸಲಾಗಿದೆ.' : 'Speech language set to English.';
    speak(msg, lang === 'kn-IN' ? 'kn-IN' : 'en-IN');
  };

  const handleTestSpeech = () => {
    const isKn = preferences.preferredSpeechLang === 'kn-IN';
    const text = isKn
      ? 'ನಮಸ್ಕಾರ! ಇದು ರಿಲೇ ಪ್ರವೇಶಸಾಧ್ಯತಾ ಧ್ವನಿ ಪರೀಕ್ಷೆಯಾಗಿದೆ. ನಾನು ನಿಮಗೆ ಹೇಗೆ ಸಹಾಯ ಮಾಡಲಿ?'
      : 'Hello! This is a Relay accessibility audio test. Technology that meets you halfway.';
    speak(text);
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 space-y-8">
      {/* Header */}
      <div className="border-b pb-4">
        <h2 className="text-xl font-bold text-slate-900">Accessibility & Speech Hub</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Customize speech synthesis rate, Indian language preferences, contrast filters, and assistive indicators.
        </p>
      </div>

      <div className="space-y-6">
        {/* Section 1: Indian Language Settings */}
        <div>
          <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">
            Default Spoken Language
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <button
              onClick={() => handleLanguageChange('en-IN')}
              className={`p-4 rounded-xl border text-left transition flex items-center justify-between ${
                preferences.preferredSpeechLang === 'en-IN'
                  ? 'border-emerald-600 bg-emerald-50/50 ring-2 ring-emerald-500/20'
                  : 'border-slate-200 hover:bg-slate-50'
              }`}
            >
              <div>
                <strong className="block text-sm font-bold text-slate-900">English (India)</strong>
                <span className="text-xs text-slate-500">en-IN • Primary</span>
              </div>
              {preferences.preferredSpeechLang === 'en-IN' && <Check className="w-5 h-5 text-emerald-600" />}
            </button>

            <button
              onClick={() => handleLanguageChange('kn-IN')}
              className={`p-4 rounded-xl border text-left transition flex items-center justify-between ${
                preferences.preferredSpeechLang === 'kn-IN'
                  ? 'border-emerald-600 bg-emerald-50/50 ring-2 ring-emerald-500/20'
                  : 'border-slate-200 hover:bg-slate-50'
              }`}
            >
              <div>
                <strong className="block text-sm font-bold text-slate-900">ಕನ್ನಡ (Kannada)</strong>
                <span className="text-xs text-slate-500">kn-IN • Native Speech</span>
              </div>
              {preferences.preferredSpeechLang === 'kn-IN' && <Check className="w-5 h-5 text-emerald-600" />}
            </button>

            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 text-left opacity-75">
              <div className="flex justify-between items-center">
                <strong className="block text-sm font-bold text-slate-700">हिन्दी (Hindi)</strong>
                <span className="text-[10px] bg-slate-200 px-1.5 py-0.5 rounded font-bold">Ready</span>
              </div>
              <span className="text-xs text-slate-400">Bhashini API architecture ready</span>
            </div>
          </div>
        </div>

        {/* Section 2: Speech Speed & Pitch Slider */}
        <div className="pt-4 border-t border-slate-200 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Text-to-Speech Speed ({preferences.voiceSpeed}x)</h3>
              <p className="text-xs text-slate-500">Adjust the conversational reading pace for optimal comfort.</p>
            </div>
            <button
              onClick={handleTestSpeech}
              className="px-4 py-2 rounded-xl bg-emerald-100 hover:bg-emerald-200 text-emerald-800 text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
            >
              <Volume2 className="w-4 h-4" /> {isSpeaking ? 'Playing...' : 'Test Speech'}
            </button>
          </div>

          <input
            type="range"
            min="0.6"
            max="1.6"
            step="0.1"
            value={preferences.voiceSpeed}
            onChange={(e) => handleSpeechRateChange(parseFloat(e.target.value))}
            className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-700"
          />
          <div className="flex justify-between text-[11px] font-semibold text-slate-400">
            <span>0.6x (Slower)</span>
            <span>1.0x (Normal)</span>
            <span>1.6x (Faster)</span>
          </div>
        </div>

        {/* Section 3: Visual & Focus Customizations */}
        <div className="pt-4 border-t border-slate-200 space-y-4">
          <h3 className="text-sm font-bold text-slate-900">Visual & Focus Indicators</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* High Contrast */}
            <div className="p-4 rounded-xl border border-slate-200 flex items-center justify-between bg-slate-50">
              <div>
                <strong className="block text-xs font-bold text-slate-900">High Contrast Filter</strong>
                <span className="text-[11px] text-slate-500">Increases contrast and outlines form inputs.</span>
              </div>
              <button
                onClick={toggleHighContrast}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                  preferences.highContrast
                    ? 'bg-amber-500 text-black'
                    : 'bg-white border border-slate-300 text-slate-700'
                }`}
              >
                {preferences.highContrast ? 'Enabled' : 'Disabled'}
              </button>
            </div>

            {/* Large Text */}
            <div className="p-4 rounded-xl border border-slate-200 flex items-center justify-between bg-slate-50">
              <div>
                <strong className="block text-xs font-bold text-slate-900">Large Text Scaling</strong>
                <span className="text-[11px] text-slate-500">Scales body and heading typography by 115%.</span>
              </div>
              <button
                onClick={toggleLargeText}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                  preferences.largeText
                    ? 'bg-emerald-600 text-white'
                    : 'bg-white border border-slate-300 text-slate-700'
                }`}
              >
                {preferences.largeText ? 'Enabled' : 'Disabled'}
              </button>
            </div>
          </div>
        </div>

        {/* Section 4: Universal Shortcuts */}
        <div className="p-4 rounded-xl bg-slate-900 text-white space-y-2">
          <div className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
            <Keyboard className="w-4 h-4" /> Keyboard Shortcuts
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-1">
            <div className="flex justify-between items-center bg-slate-800 p-2.5 rounded-lg">
              <span>Activate Relay Voice</span>
              <kbd className="px-2 py-1 bg-slate-700 rounded font-mono font-bold text-emerald-300">Alt + R</kbd>
            </div>
            <div className="flex justify-between items-center bg-slate-800 p-2.5 rounded-lg">
              <span>Toggle Voice Microphone</span>
              <kbd className="px-2 py-1 bg-slate-700 rounded font-mono font-bold text-emerald-300">Alt + V</kbd>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
