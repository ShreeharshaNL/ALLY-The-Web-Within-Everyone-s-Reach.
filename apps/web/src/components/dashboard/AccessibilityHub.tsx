import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAccessibility } from '../../context/AccessibilityContext';
import {
  Eye,
  Volume2,
  Globe,
  Sliders,
  Sparkles,
  Check,
  Play,
  Keyboard,
  ArrowLeft,
  Home,
  Sun,
  Moon,
  Type,
  Activity,
  Layers
} from 'lucide-react';

export const AccessibilityHub: React.FC = () => {
  const {
    preferences,
    updatePreferences,
    toggleHighContrast,
    toggleLargeText,
    toggleTheme,
    speak,
    isSpeaking
  } = useAccessibility();

  const [testPitch, setTestPitch] = useState<number>(preferences.voicePitch || 1.0);
  const [testVolume, setTestVolume] = useState<number>(preferences.voiceVolume || 1.0);
  const isKannada = preferences.preferredSpeechLang === 'kn-IN';
  const isLight = preferences.theme === 'light';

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
      ? 'ನಮಸ್ಕಾರ! ಇದು ಅಲೈ (ALLY) ಪ್ರವೇಶಸಾಧ್ಯತಾ ಧ್ವನಿ ಪರೀಕ್ಷೆಯಾಗಿದೆ. ಎಲ್ಲರ ಕೈಗೆಟುಕುವ ಅಂತರ್ಜಾಲ.'
      : 'Hello! This is an ALLY accessibility speech test. The web, within everyone’s reach.';
    speak(text);
  };

  return (
    <div
      className={`rounded-3xl shadow-xl border p-6 sm:p-8 space-y-8 font-sans transition-colors ${
        isLight
          ? 'bg-white border-slate-200 text-slate-900'
          : 'bg-[#0b1329] border-slate-800 text-white'
      }`}
    >
      {/* Navigation Breadcrumb & Back to Home Button */}
      <div
        className={`flex items-center justify-between border-b pb-5 ${
          isLight ? 'border-slate-200' : 'border-slate-800'
        }`}
      >
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-400 mb-1 font-mono">
            <Link to="/" className="hover:text-emerald-500 flex items-center gap-1 transition">
              <Home className="w-3.5 h-3.5" />
              <span>Home</span>
            </Link>
            <span>/</span>
            <span className="text-emerald-500 font-semibold">Accessibility Hub</span>
          </div>
          <h2 className="text-2xl font-black tracking-tight">Accessibility & Speech Controls</h2>
        </div>

        {/* Prominent Back to Home Button */}
        <Link
          to="/"
          className={`px-4 py-2.5 rounded-xl border text-xs font-bold transition flex items-center gap-2 shadow-sm ${
            isLight
              ? 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-800 hover:border-emerald-500'
              : 'bg-slate-900 hover:bg-slate-800 border-slate-700/80 text-slate-200 hover:border-emerald-500/50'
          }`}
        >
          <ArrowLeft className="w-4 h-4 text-emerald-500" />
          <span>Back to Home</span>
        </Link>
      </div>

      <div className="space-y-8">
        {/* Section 1: Spoken Language Preferences */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 font-mono">
              1. Conversational Speech Language
            </label>
            <span className="text-[10px] font-mono text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
              Active: {preferences.preferredSpeechLang}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* English */}
            <button
              onClick={() => handleLanguageChange('en-IN')}
              className={`p-4 rounded-2xl border text-left transition flex items-center justify-between ${
                preferences.preferredSpeechLang === 'en-IN'
                  ? 'border-emerald-500 bg-emerald-500/10 ring-2 ring-emerald-500/20'
                  : isLight
                  ? 'border-slate-200 bg-slate-50 hover:bg-slate-100'
                  : 'border-slate-800 bg-slate-900/60 hover:bg-slate-800'
              }`}
            >
              <div>
                <strong className="block text-sm font-bold">English (India)</strong>
                <span className="text-xs text-slate-400">en-IN • Primary Conversational Voice</span>
              </div>
              {preferences.preferredSpeechLang === 'en-IN' && <Check className="w-5 h-5 text-emerald-500" />}
            </button>

            {/* Kannada */}
            <button
              onClick={() => handleLanguageChange('kn-IN')}
              className={`p-4 rounded-2xl border text-left transition flex items-center justify-between ${
                preferences.preferredSpeechLang === 'kn-IN'
                  ? 'border-emerald-500 bg-emerald-500/10 ring-2 ring-emerald-500/20'
                  : isLight
                  ? 'border-slate-200 bg-slate-50 hover:bg-slate-100'
                  : 'border-slate-800 bg-slate-900/60 hover:bg-slate-800'
              }`}
            >
              <div>
                <strong className="block text-sm font-bold">ಕನ್ನಡ (Kannada)</strong>
                <span className="text-xs text-slate-400">kn-IN • Fluent Native STT & TTS</span>
              </div>
              {preferences.preferredSpeechLang === 'kn-IN' && <Check className="w-5 h-5 text-emerald-500" />}
            </button>

            {/* Hindi */}
            <div
              className={`p-4 rounded-2xl border text-left opacity-75 ${
                isLight ? 'border-slate-200 bg-slate-50' : 'border-slate-800 bg-slate-900/40'
              }`}
            >
              <div className="flex justify-between items-center">
                <strong className="block text-sm font-bold">हिन्दी (Hindi)</strong>
                <span className="text-[10px] font-mono bg-slate-700 text-slate-200 px-1.5 py-0.5 rounded font-bold">
                  Ready
                </span>
              </div>
              <span className="text-xs text-slate-400">National language architecture</span>
            </div>
          </div>
        </div>

        {/* Section 2: Speech Synthesis Fine-Tuning */}
        <div
          className={`pt-6 border-t space-y-5 ${isLight ? 'border-slate-200' : 'border-slate-800'}`}
        >
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold">2. Speech Pace & Acoustics</h3>
              <p className="text-xs text-slate-400">Calibrate speech rate and volume for optimal clarity.</p>
            </div>
            <button
              onClick={handleTestSpeech}
              className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-black transition flex items-center gap-2 shadow-md shadow-emerald-500/20"
            >
              <Volume2 className="w-4 h-4" /> {isSpeaking ? 'Playing...' : 'Test Audio'}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {/* Speed */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-slate-400">Speech Rate</span>
                <span className="text-emerald-500 font-bold">{preferences.voiceSpeed}x</span>
              </div>
              <input
                type="range"
                min="0.6"
                max="1.6"
                step="0.05"
                value={preferences.voiceSpeed}
                onChange={(e) => handleSpeechRateChange(parseFloat(e.target.value))}
                className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-500"
              />
              <div className="flex justify-between text-[10px] font-mono text-slate-500">
                <span>0.6x (Slower)</span>
                <span>0.95x (Default)</span>
                <span>1.6x (Faster)</span>
              </div>
            </div>

            {/* Pitch */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-slate-400">Voice Pitch</span>
                <span className="text-emerald-500 font-bold">{preferences.voicePitch || 1.0}x</span>
              </div>
              <input
                type="range"
                min="0.8"
                max="1.2"
                step="0.05"
                value={preferences.voicePitch || 1.0}
                onChange={(e) => updatePreferences({ voicePitch: parseFloat(e.target.value) })}
                className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-500"
              />
              <div className="flex justify-between text-[10px] font-mono text-slate-500">
                <span>0.8x (Deeper)</span>
                <span>1.0x (Natural)</span>
                <span>1.2x (Higher)</span>
              </div>
            </div>
          </div>
        </div>

        {/* Section 3: Visual & Accessibility Mode Filters */}
        <div
          className={`pt-6 border-t space-y-4 ${isLight ? 'border-slate-200' : 'border-slate-800'}`}
        >
          <h3 className="text-base font-bold">3. Visual Ergonomics & Color Modes</h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Theme Toggle */}
            <div
              className={`p-4 rounded-2xl border flex items-center justify-between ${
                isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-900/60 border-slate-800'
              }`}
            >
              <div>
                <strong className="block text-xs font-bold">Theme Mode</strong>
                <span className="text-[11px] text-slate-400">{isLight ? 'Light Mode' : 'Dark Mode'}</span>
              </div>
              <button
                onClick={toggleTheme}
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 font-bold text-xs transition"
              >
                {isLight ? <Moon className="w-4 h-4 text-slate-300" /> : <Sun className="w-4 h-4 text-amber-400" />}
              </button>
            </div>

            {/* High Contrast */}
            <div
              className={`p-4 rounded-2xl border flex items-center justify-between ${
                isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-900/60 border-slate-800'
              }`}
            >
              <div>
                <strong className="block text-xs font-bold">High Contrast Filter</strong>
                <span className="text-[11px] text-slate-400">Amber focus outlines</span>
              </div>
              <button
                onClick={toggleHighContrast}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                  preferences.highContrast
                    ? 'bg-amber-400 text-black'
                    : 'bg-slate-800 border border-slate-700 text-slate-300'
                }`}
              >
                {preferences.highContrast ? 'ON' : 'OFF'}
              </button>
            </div>

            {/* Large Text */}
            <div
              className={`p-4 rounded-2xl border flex items-center justify-between ${
                isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-900/60 border-slate-800'
              }`}
            >
              <div>
                <strong className="block text-xs font-bold">Large Text (115%)</strong>
                <span className="text-[11px] text-slate-400">Low-vision scaling</span>
              </div>
              <button
                onClick={toggleLargeText}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                  preferences.largeText
                    ? 'bg-emerald-500 text-black'
                    : 'bg-slate-800 border border-slate-700 text-slate-300'
                }`}
              >
                {preferences.largeText ? 'ON' : 'OFF'}
              </button>
            </div>

            {/* Dyslexia Legibility Font */}
            <div
              className={`p-4 rounded-2xl border flex items-center justify-between ${
                isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-900/60 border-slate-800'
              }`}
            >
              <div>
                <strong className="block text-xs font-bold">Dyslexia Font Mode</strong>
                <span className="text-[11px] text-slate-400">Enhanced character spacing</span>
              </div>
              <button
                onClick={() => updatePreferences({ dyslexiaFont: !preferences.dyslexiaFont })}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                  preferences.dyslexiaFont
                    ? 'bg-emerald-500 text-black'
                    : 'bg-slate-800 border border-slate-700 text-slate-300'
                }`}
              >
                {preferences.dyslexiaFont ? 'ON' : 'OFF'}
              </button>
            </div>

            {/* Color Blindness Filters */}
            <div
              className={`sm:col-span-2 p-4 rounded-2xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 ${
                isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-900/60 border-slate-800'
              }`}
            >
              <div>
                <strong className="block text-xs font-bold">Color Vision Assist Mode</strong>
                <span className="text-[11px] text-slate-400">Simulates and enhances Daltonization filters</span>
              </div>
              <select
                value={preferences.colorBlindMode || 'none'}
                onChange={(e) => updatePreferences({ colorBlindMode: e.target.value as any })}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
                  isLight ? 'bg-white border-slate-300 text-slate-800' : 'bg-slate-800 border-slate-700 text-white'
                }`}
              >
                <option value="none">Standard Vision</option>
                <option value="protanopia">Protanopia (Red-Blind)</option>
                <option value="deuteranopia">Deuteranopia (Green-Blind)</option>
                <option value="tritanopia">Tritanopia (Blue-Blind)</option>
                <option value="achromatopsia">Achromatopsia (Monochrome)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Section 4: Universal Shortcuts */}
        <div
          className={`p-5 rounded-2xl border space-y-3 font-mono ${
            isLight ? 'bg-slate-900 text-white border-slate-800' : 'bg-[#050914] text-white border-slate-800'
          }`}
        >
          <div className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
            <Keyboard className="w-4 h-4" /> Universal In-Page Shortcuts
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="flex justify-between items-center bg-slate-800/80 p-3 rounded-xl border border-slate-700">
              <span>Activate ALLY Voice Companion</span>
              <kbd className="px-2 py-1 bg-slate-700 rounded font-bold text-emerald-400 border border-slate-600">
                Alt + R
              </kbd>
            </div>
            <div className="flex justify-between items-center bg-slate-800/80 p-3 rounded-xl border border-slate-700">
              <span>Toggle Voice Microphone</span>
              <kbd className="px-2 py-1 bg-slate-700 rounded font-bold text-emerald-400 border border-slate-600">
                Alt + V
              </kbd>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
