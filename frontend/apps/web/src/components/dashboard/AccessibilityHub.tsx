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
import { motion } from 'framer-motion';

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

  const containerVariants = {
    hidden: { opacity: 0, y: 15 },
    show: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.4,
        staggerChildren: 0.08
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className={`rounded-2xl shadow-xl p-6 sm:p-8 space-y-8 font-sans backdrop-blur-xl border transition ${
        isLight
          ? 'bg-white/95 border-slate-200 text-slate-900 shadow-slate-200/50'
          : 'bg-zinc-900/60 border-white/10 text-white shadow-xl'
      }`}
    >
      {/* Navigation Breadcrumb & Back to Home Button */}
      <div
        className={`flex items-center justify-between border-b pb-5 ${
          isLight ? 'border-slate-200' : 'border-zinc-800/80'
        }`}
      >
        <div>
          <div
            className={`flex items-center gap-2 text-xs mb-1 font-mono ${
              isLight ? 'text-slate-500' : 'text-zinc-400'
            }`}
          >
            <Link to="/" className="hover:text-emerald-500 flex items-center gap-1 transition">
              <Home className="w-3.5 h-3.5" />
              <span>Home</span>
            </Link>
            <span>/</span>
            <span className="text-emerald-500 font-semibold">Accessibility Hub</span>
          </div>
          <h2
            className={`text-2xl font-black tracking-tight ${
              isLight ? 'text-slate-900' : 'text-zinc-100'
            }`}
          >
            Accessibility & Speech Controls
          </h2>
        </div>

        {/* Prominent Back to Home Button */}
        <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
          <Link
            to="/"
            className={`px-4 py-2.5 rounded-xl border text-xs font-bold transition flex items-center gap-2 shadow-sm ${
              isLight
                ? 'border-slate-300 bg-slate-100 hover:bg-slate-200 text-slate-800'
                : 'border-zinc-700/80 bg-zinc-950 text-zinc-200 hover:border-emerald-500/50'
            }`}
          >
            <ArrowLeft className="w-4 h-4 text-emerald-500" />
            <span>Back to Home</span>
          </Link>
        </motion.div>
      </div>

      <div className="space-y-8">
        {/* Section 1: Spoken Language Preferences */}
        <motion.div variants={itemVariants} className="space-y-3">
          <div className="flex items-center justify-between">
            <label
              className={`block text-xs font-bold uppercase tracking-wider font-mono ${
                isLight ? 'text-slate-600' : 'text-zinc-400'
              }`}
            >
              1. Conversational Speech Language
            </label>
            <span
              className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${
                isLight
                  ? 'text-emerald-800 bg-emerald-50 border-emerald-300'
                  : 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30'
              }`}
            >
              Active: {preferences.preferredSpeechLang}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* English */}
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleLanguageChange('en-IN')}
              className={`p-4 rounded-xl border text-left transition flex items-center justify-between ${
                preferences.preferredSpeechLang === 'en-IN'
                  ? 'border-emerald-500 bg-emerald-500/10 ring-1 ring-emerald-500/30'
                  : isLight
                  ? 'border-slate-200 bg-slate-50 hover:bg-slate-100'
                  : 'border-zinc-800 bg-zinc-950/40 hover:bg-zinc-800/40'
              }`}
            >
              <div>
                <strong
                  className={`block text-sm font-bold ${
                    isLight ? 'text-slate-900' : 'text-zinc-100'
                  }`}
                >
                  English (India)
                </strong>
                <span className={`text-xs ${isLight ? 'text-slate-500' : 'text-zinc-400'}`}>
                  en-IN • Primary Conversational Voice
                </span>
              </div>
              {preferences.preferredSpeechLang === 'en-IN' && (
                <Check className="w-5 h-5 text-emerald-500" />
              )}
            </motion.button>

            {/* Kannada */}
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleLanguageChange('kn-IN')}
              className={`p-4 rounded-xl border text-left transition flex items-center justify-between ${
                preferences.preferredSpeechLang === 'kn-IN'
                  ? 'border-emerald-500 bg-emerald-500/10 ring-1 ring-emerald-500/30'
                  : isLight
                  ? 'border-slate-200 bg-slate-50 hover:bg-slate-100'
                  : 'border-zinc-800 bg-zinc-950/40 hover:bg-zinc-800/40'
              }`}
            >
              <div>
                <strong
                  className={`block text-sm font-bold ${
                    isLight ? 'text-slate-900' : 'text-zinc-100'
                  }`}
                >
                  ಕನ್ನಡ (Kannada)
                </strong>
                <span className={`text-xs ${isLight ? 'text-slate-500' : 'text-zinc-400'}`}>
                  kn-IN • Fluent Native STT & TTS
                </span>
              </div>
              {preferences.preferredSpeechLang === 'kn-IN' && (
                <Check className="w-5 h-5 text-emerald-500" />
              )}
            </motion.button>

            {/* Hindi */}
            <div
              className={`p-4 rounded-xl border text-left opacity-60 ${
                isLight
                  ? 'border-slate-200 bg-slate-50'
                  : 'border-zinc-800 bg-zinc-950/20'
              }`}
            >
              <div className="flex justify-between items-center">
                <strong
                  className={`block text-sm font-bold ${
                    isLight ? 'text-slate-700' : 'text-zinc-300'
                  }`}
                >
                  हिन्दी (Hindi)
                </strong>
                <span
                  className={`text-[10px] font-mono px-1.5 py-0.5 rounded font-bold border ${
                    isLight
                      ? 'bg-slate-200 text-slate-700 border-slate-300'
                      : 'bg-zinc-800 text-zinc-400 border-zinc-700/50'
                  }`}
                >
                  Ready
                </span>
              </div>
              <span className={`text-xs ${isLight ? 'text-slate-500' : 'text-zinc-500'}`}>
                National language architecture
              </span>
            </div>
          </div>
        </motion.div>

        {/* Section 2: Speech Synthesis Fine-Tuning */}
        <motion.div
          variants={itemVariants}
          className={`pt-6 border-t space-y-5 ${
            isLight ? 'border-slate-200' : 'border-zinc-800/80'
          }`}
        >
          <div className="flex items-center justify-between">
            <div>
              <h3
                className={`text-base font-bold ${
                  isLight ? 'text-slate-900' : 'text-zinc-100'
                }`}
              >
                2. Speech Pace & Acoustics
              </h3>
              <p className={`text-xs ${isLight ? 'text-slate-500' : 'text-zinc-400'}`}>
                Calibrate speech rate and volume for optimal clarity.
              </p>
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleTestSpeech}
              className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-black transition flex items-center gap-2 shadow-lg shadow-emerald-500/10"
            >
              <Volume2 className="w-4 h-4" /> {isSpeaking ? 'Playing...' : 'Test Audio'}
            </motion.button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {/* Speed */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-mono">
                <span className={isLight ? 'text-slate-600' : 'text-zinc-400'}>Speech Rate</span>
                <span className="text-emerald-500 font-bold">{preferences.voiceSpeed}x</span>
              </div>
              <input
                type="range"
                min="0.6"
                max="1.6"
                step="0.05"
                value={preferences.voiceSpeed}
                onChange={(e) => handleSpeechRateChange(parseFloat(e.target.value))}
                className={`w-full h-2 rounded-lg appearance-none cursor-pointer accent-emerald-500 ${
                  isLight ? 'bg-slate-200' : 'bg-zinc-800'
                }`}
              />
              <div
                className={`flex justify-between text-[10px] font-mono ${
                  isLight ? 'text-slate-400' : 'text-zinc-500'
                }`}
              >
                <span>0.6x (Slower)</span>
                <span>0.95x (Default)</span>
                <span>1.6x (Faster)</span>
              </div>
            </div>

            {/* Pitch */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-mono">
                <span className={isLight ? 'text-slate-600' : 'text-zinc-400'}>Voice Pitch</span>
                <span className="text-emerald-500 font-bold">{preferences.voicePitch || 1.0}x</span>
              </div>
              <input
                type="range"
                min="0.8"
                max="1.2"
                step="0.05"
                value={preferences.voicePitch || 1.0}
                onChange={(e) => updatePreferences({ voicePitch: parseFloat(e.target.value) })}
                className={`w-full h-2 rounded-lg appearance-none cursor-pointer accent-emerald-500 ${
                  isLight ? 'bg-slate-200' : 'bg-zinc-800'
                }`}
              />
              <div
                className={`flex justify-between text-[10px] font-mono ${
                  isLight ? 'text-slate-400' : 'text-zinc-500'
                }`}
              >
                <span>0.8x (Deeper)</span>
                <span>1.0x (Natural)</span>
                <span>1.2x (Higher)</span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Section 3: Visual & Accessibility Mode Filters */}
        <motion.div
          variants={itemVariants}
          className={`pt-6 border-t space-y-4 ${
            isLight ? 'border-slate-200' : 'border-zinc-800/80'
          }`}
        >
          <h3
            className={`text-base font-bold ${
              isLight ? 'text-slate-900' : 'text-zinc-100'
            }`}
          >
            3. Visual Ergonomics & Color Modes
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Theme Toggle */}
            <div
              className={`p-4 rounded-xl border flex items-center justify-between ${
                isLight ? 'border-slate-200 bg-slate-50' : 'border-zinc-800 bg-zinc-950/40'
              }`}
            >
              <div>
                <strong
                  className={`block text-xs font-bold ${
                    isLight ? 'text-slate-800' : 'text-zinc-300'
                  }`}
                >
                  Theme Mode
                </strong>
                <span className={`text-[11px] ${isLight ? 'text-slate-500' : 'text-zinc-400'}`}>
                  {isLight ? 'Light Mode' : 'Dark Mode'}
                </span>
              </div>
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={toggleTheme}
                className={`p-2 rounded-xl border transition ${
                  isLight
                    ? 'bg-white hover:bg-slate-100 border-slate-300 text-slate-700'
                    : 'bg-zinc-800 hover:bg-zinc-700 border-zinc-700/50 text-amber-300'
                }`}
              >
                {isLight ? <Moon className="w-4 h-4 text-slate-700" /> : <Sun className="w-4 h-4 text-amber-400" />}
              </motion.button>
            </div>

            {/* High Contrast */}
            <div
              className={`p-4 rounded-xl border flex items-center justify-between ${
                isLight ? 'border-slate-200 bg-slate-50' : 'border-zinc-800 bg-zinc-950/40'
              }`}
            >
              <div>
                <strong
                  className={`block text-xs font-bold ${
                    isLight ? 'text-slate-800' : 'text-zinc-300'
                  }`}
                >
                  High Contrast Filter
                </strong>
                <span className={`text-[11px] ${isLight ? 'text-slate-500' : 'text-zinc-400'}`}>
                  Amber focus outlines
                </span>
              </div>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={toggleHighContrast}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition border ${
                  preferences.highContrast
                    ? 'bg-amber-400 border-amber-500 text-black shadow-md'
                    : isLight
                    ? 'bg-white border-slate-300 text-slate-700 hover:bg-slate-100'
                    : 'bg-zinc-800 border-zinc-700 text-zinc-300 hover:bg-zinc-750'
                }`}
              >
                {preferences.highContrast ? 'ON' : 'OFF'}
              </motion.button>
            </div>

            {/* Large Text */}
            <div
              className={`p-4 rounded-xl border flex items-center justify-between ${
                isLight ? 'border-slate-200 bg-slate-50' : 'border-zinc-800 bg-zinc-950/40'
              }`}
            >
              <div>
                <strong
                  className={`block text-xs font-bold ${
                    isLight ? 'text-slate-800' : 'text-zinc-300'
                  }`}
                >
                  Large Text (115%)
                </strong>
                <span className={`text-[11px] ${isLight ? 'text-slate-500' : 'text-zinc-400'}`}>
                  Low-vision scaling
                </span>
              </div>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={toggleLargeText}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition border ${
                  preferences.largeText
                    ? 'bg-emerald-500 border-emerald-600 text-black shadow-md'
                    : isLight
                    ? 'bg-white border-slate-300 text-slate-700 hover:bg-slate-100'
                    : 'bg-zinc-800 border-zinc-700 text-zinc-300 hover:bg-zinc-750'
                }`}
              >
                {preferences.largeText ? 'ON' : 'OFF'}
              </motion.button>
            </div>

            {/* Dyslexia Legibility Font */}
            <div
              className={`p-4 rounded-xl border flex items-center justify-between ${
                isLight ? 'border-slate-200 bg-slate-50' : 'border-zinc-800 bg-zinc-950/40'
              }`}
            >
              <div>
                <strong
                  className={`block text-xs font-bold ${
                    isLight ? 'text-slate-800' : 'text-zinc-300'
                  }`}
                >
                  Dyslexia Font Mode
                </strong>
                <span className={`text-[11px] ${isLight ? 'text-slate-500' : 'text-zinc-400'}`}>
                  Enhanced character spacing
                </span>
              </div>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => updatePreferences({ dyslexiaFont: !preferences.dyslexiaFont })}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition border ${
                  preferences.dyslexiaFont
                    ? 'bg-emerald-500 border-emerald-600 text-black shadow-md'
                    : isLight
                    ? 'bg-white border-slate-300 text-slate-700 hover:bg-slate-100'
                    : 'bg-zinc-800 border-zinc-700 text-zinc-300 hover:bg-zinc-750'
                }`}
              >
                {preferences.dyslexiaFont ? 'ON' : 'OFF'}
              </motion.button>
            </div>

            {/* Color Blindness Filters */}
            <div
              className={`sm:col-span-2 p-4 rounded-xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 ${
                isLight ? 'border-slate-200 bg-slate-50' : 'border-zinc-800 bg-zinc-950/40'
              }`}
            >
              <div>
                <strong
                  className={`block text-xs font-bold ${
                    isLight ? 'text-slate-800' : 'text-zinc-300'
                  }`}
                >
                  Color Vision Assist Mode
                </strong>
                <span className={`text-[11px] ${isLight ? 'text-slate-500' : 'text-zinc-400'}`}>
                  Simulates and enhances Daltonization filters
                </span>
              </div>
              <select
                value={preferences.colorBlindMode || 'none'}
                onChange={(e) => updatePreferences({ colorBlindMode: e.target.value as any })}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold border outline-none focus:ring-1 focus:ring-emerald-500 ${
                  isLight
                    ? 'bg-white border-slate-300 text-slate-900'
                    : 'bg-zinc-900 border-zinc-700 text-white'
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
        </motion.div>

        {/* Section 4: Universal Shortcuts */}
        <motion.div
          variants={itemVariants}
          className={`p-5 rounded-xl border space-y-3 font-mono ${
            isLight ? 'border-slate-200 bg-slate-50' : 'border-zinc-800/80 bg-zinc-950/60'
          }`}
        >
          <div className="text-xs font-bold text-emerald-500 uppercase tracking-wider flex items-center gap-1.5">
            <Keyboard className="w-4 h-4" /> Universal In-Page Shortcuts
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div
              className={`flex justify-between items-center p-3 rounded-xl border ${
                isLight
                  ? 'bg-white border-slate-200 text-slate-800'
                  : 'bg-zinc-900/60 border-zinc-800 text-zinc-300'
              }`}
            >
              <span className={isLight ? 'text-slate-800' : 'text-zinc-300'}>
                Activate ALLY Voice Companion
              </span>
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <kbd
                  className={`px-1.5 py-0.5 border rounded font-mono text-[11px] ${
                    isLight
                      ? 'bg-slate-100 border-slate-300 text-slate-700'
                      : 'bg-zinc-800 border-zinc-700/50 text-zinc-300'
                  }`}
                >
                  Alt
                </kbd>
                <span className={isLight ? 'text-slate-400' : 'text-zinc-500'}>+</span>
                <kbd
                  className={`px-1.5 py-0.5 border rounded font-mono text-[11px] font-bold ${
                    isLight
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                      : 'bg-zinc-800 border-zinc-700/50 text-emerald-400'
                  }`}
                >
                  R
                </kbd>
              </span>
            </div>
            <div
              className={`flex justify-between items-center p-3 rounded-xl border ${
                isLight
                  ? 'bg-white border-slate-200 text-slate-800'
                  : 'bg-zinc-900/60 border-zinc-800 text-zinc-300'
              }`}
            >
              <span className={isLight ? 'text-slate-800' : 'text-zinc-300'}>
                Toggle Voice Microphone
              </span>
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <kbd
                  className={`px-1.5 py-0.5 border rounded font-mono text-[11px] ${
                    isLight
                      ? 'bg-slate-100 border-slate-300 text-slate-700'
                      : 'bg-zinc-800 border-zinc-700/50 text-zinc-300'
                  }`}
                >
                  Alt
                </kbd>
                <span className={isLight ? 'text-slate-400' : 'text-zinc-500'}>+</span>
                <kbd
                  className={`px-1.5 py-0.5 border rounded font-mono text-[11px] font-bold ${
                    isLight
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                      : 'bg-zinc-800 border-zinc-700/50 text-emerald-400'
                  }`}
                >
                  V
                </kbd>
              </span>
            </div>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
};
