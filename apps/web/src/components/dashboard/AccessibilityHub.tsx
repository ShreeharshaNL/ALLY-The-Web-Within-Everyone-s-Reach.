import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAccessibility } from '../../context/AccessibilityContext';
import { Eye, Volume2, Globe, Sliders, Sparkles, Check, Play, Keyboard, ArrowLeft, Home } from 'lucide-react';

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
      ? 'ನಮಸ್ಕಾರ! ಇದು ಅಲೈ (ALLY) ಪ್ರವೇಶಸಾಧ್ಯತಾ ಧ್ವನಿ ಪರೀಕ್ಷೆಯಾಗಿದೆ. ನಾನು ನಿಮಗೆ ಹೇಗೆ ಸಹಾಯ ಮಾಡಲಿ?'
      : 'Hello! This is an ALLY accessibility audio test. The web, within everyone’s reach.';
    speak(text);
  };

  return (
    <div className="bg-[#0b1329] rounded-3xl shadow-xl border border-slate-800 p-6 sm:p-8 space-y-8 text-white font-sans">
      {/* Navigation Breadcrumb & Back to Home Button */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-5">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
            <Link to="/" className="hover:text-emerald-400 flex items-center gap-1 transition">
              <Home className="w-3.5 h-3.5" />
              <span>Home</span>
            </Link>
            <span>/</span>
            <span className="text-emerald-400 font-semibold">Accessibility Settings</span>
          </div>
          <h2 className="text-2xl font-black text-white tracking-tight">Accessibility & Speech Hub</h2>
        </div>

        {/* Prominent Back to Home Button */}
        <Link
          to="/"
          className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700/80 text-slate-200 text-xs font-bold transition flex items-center gap-2 shadow-sm hover:border-emerald-500/50"
        >
          <ArrowLeft className="w-4 h-4 text-emerald-400" />
          <span>Back to Home</span>
        </Link>
      </div>

      <div className="space-y-6">
        {/* Section 1: Indian Language Settings */}
        <div className="space-y-3">
          <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider">
            Default Spoken Language
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button
              onClick={() => handleLanguageChange('en-IN')}
              className={`p-4 rounded-2xl border text-left transition flex items-center justify-between ${
                preferences.preferredSpeechLang === 'en-IN'
                  ? 'border-emerald-500 bg-emerald-950/40 ring-2 ring-emerald-500/30'
                  : 'border-slate-800 bg-slate-900/60 hover:bg-slate-800'
              }`}
            >
              <div>
                <strong className="block text-sm font-bold text-white">English (India)</strong>
                <span className="text-xs text-slate-400">en-IN • Primary Conversational Voice</span>
              </div>
              {preferences.preferredSpeechLang === 'en-IN' && <Check className="w-5 h-5 text-emerald-400" />}
            </button>

            <button
              onClick={() => handleLanguageChange('kn-IN')}
              className={`p-4 rounded-2xl border text-left transition flex items-center justify-between ${
                preferences.preferredSpeechLang === 'kn-IN'
                  ? 'border-emerald-500 bg-emerald-950/40 ring-2 ring-emerald-500/30'
                  : 'border-slate-800 bg-slate-900/60 hover:bg-slate-800'
              }`}
            >
              <div>
                <strong className="block text-sm font-bold text-white">ಕನ್ನಡ (Kannada)</strong>
                <span className="text-xs text-slate-400">kn-IN • Native Speech Recognition & TTS</span>
              </div>
              {preferences.preferredSpeechLang === 'kn-IN' && <Check className="w-5 h-5 text-emerald-400" />}
            </button>
          </div>
        </div>

        {/* Section 2: Speech Speed Slider */}
        <div className="pt-6 border-t border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-white">Text-to-Speech Speed ({preferences.voiceSpeed}x)</h3>
              <p className="text-xs text-slate-400">Adjust the assistant's reading speed for comfortable listening.</p>
            </div>
            <button
              onClick={handleTestSpeech}
              className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-black transition flex items-center gap-1.5 shadow-md"
            >
              <Volume2 className="w-4 h-4" /> {isSpeaking ? 'Playing...' : 'Test Voice'}
            </button>
          </div>

          <input
            type="range"
            min="0.6"
            max="1.6"
            step="0.05"
            value={preferences.voiceSpeed}
            onChange={(e) => handleSpeechRateChange(parseFloat(e.target.value))}
            className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-400"
          />
          <div className="flex justify-between text-[11px] font-mono text-slate-400">
            <span>0.6x (Slower)</span>
            <span>0.92x (Default Calibrated)</span>
            <span>1.6x (Faster)</span>
          </div>
        </div>

        {/* Section 3: Visual & Focus Customizations */}
        <div className="pt-6 border-t border-slate-800 space-y-4">
          <h3 className="text-sm font-bold text-white">Visual Assistive Indicators</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* High Contrast */}
            <div className="p-4 rounded-2xl border border-slate-800 bg-slate-900/60 flex items-center justify-between">
              <div>
                <strong className="block text-xs font-bold text-white">High Contrast Filter</strong>
                <span className="text-[11px] text-slate-400">Outlines active inputs and enhances visibility.</span>
              </div>
              <button
                onClick={toggleHighContrast}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                  preferences.highContrast
                    ? 'bg-amber-400 text-black'
                    : 'bg-slate-800 border border-slate-700 text-slate-300'
                }`}
              >
                {preferences.highContrast ? 'Enabled' : 'Disabled'}
              </button>
            </div>

            {/* Large Text */}
            <div className="p-4 rounded-2xl border border-slate-800 bg-slate-900/60 flex items-center justify-between">
              <div>
                <strong className="block text-xs font-bold text-white">Large Text Scaling</strong>
                <span className="text-[11px] text-slate-400">Scales UI text to 115% for low-vision reading.</span>
              </div>
              <button
                onClick={toggleLargeText}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                  preferences.largeText
                    ? 'bg-emerald-500 text-black'
                    : 'bg-slate-800 border border-slate-700 text-slate-300'
                }`}
              >
                {preferences.largeText ? 'Enabled' : 'Disabled'}
              </button>
            </div>
          </div>
        </div>

        {/* Section 4: Universal Shortcuts */}
        <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 text-white space-y-3 font-mono">
          <div className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
            <Keyboard className="w-4 h-4" /> Universal Keyboard Triggers
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="flex justify-between items-center bg-slate-900/80 p-3 rounded-xl border border-slate-800">
              <span>Activate ALLY Voice Assistant</span>
              <kbd className="px-2 py-1 bg-slate-800 rounded font-bold text-emerald-400 border border-slate-700">Alt + R</kbd>
            </div>
            <div className="flex justify-between items-center bg-slate-900/80 p-3 rounded-xl border border-slate-800">
              <span>Toggle Voice Microphone</span>
              <kbd className="px-2 py-1 bg-slate-800 rounded font-bold text-emerald-400 border border-slate-700">Alt + V</kbd>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
