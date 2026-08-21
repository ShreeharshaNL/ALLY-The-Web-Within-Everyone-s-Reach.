import React from 'react';
import { Link } from 'react-router-dom';
import { Mic, ArrowRight, Sparkles, Shield, Volume2, Globe, CheckCircle2 } from 'lucide-react';
import { useAccessibility } from '../../context/AccessibilityContext';

export const Hero: React.FC = () => {
  const { preferences, speak } = useAccessibility();
  const isKannada = preferences.preferredSpeechLang === 'kn-IN';

  const handleHearIntroduction = () => {
    const text = isKannada
      ? 'ನಮಸ್ಕಾರ! ರಿಲೇ ಗೆ ಸುಸ್ವಾಗತ. ತಂತ್ರಜ್ಞಾನ ನಿಮ್ಮೊಂದಿಗೆ ಅರ್ಧದಾರಿಯವರೆಗೆ ಭೇಟಿಯಾಗುತ್ತದೆ. ಸಂಕೀರ್ಣ ವೆಬ್‌ಸೈಟ್‌ಗಳನ್ನು ಧ್ವನಿಯ ಮೂಲಕ ಸುಲಭವಾಗಿ ಬಳಸಿ.'
      : 'Welcome to Relay. Technology that meets you halfway. Make any digital experience easier to access using voice and natural language.';
    speak(text);
  };

  return (
    <section className="relative overflow-hidden pt-12 pb-20 lg:pt-20 lg:pb-28 bg-gradient-to-b from-emerald-50/50 via-slate-50 to-white">
      {/* Decorative background shapes */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-full overflow-hidden pointer-events-none -z-10">
        <div className="absolute -top-40 right-0 w-96 h-96 bg-emerald-200/40 rounded-full blur-3xl" />
        <div className="absolute top-60 -left-20 w-80 h-80 bg-teal-200/30 rounded-full blur-3xl" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto space-y-6">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-100/80 border border-emerald-300 text-emerald-800 text-xs font-semibold shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
            <span>{isKannada ? 'ಭಾರತೀಯ ನಾಗರಿಕ ಸೇವೆಗಳಿಗಾಗಿ ಎಐ ಸಹಾಯಕ' : 'AI-Powered Accessibility Layer for Indian Digital Services'}</span>
          </div>

          {/* Headline */}
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 leading-[1.15]">
            {isKannada ? (
              <>
                ತಂತ್ರಜ್ಞಾನ ನಿಮ್ಮೊಂದಿಗೆ <br />
                <span className="bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
                  ಅರ್ಧದಾರಿಯವರೆಗೆ ಭೇಟಿಯಾಗುತ್ತದೆ.
                </span>
              </>
            ) : (
              <>
                Technology that meets you <br />
                <span className="bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
                  halfway.
                </span>
              </>
            )}
          </h1>

          {/* Subtitle */}
          <p className="text-lg sm:text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed">
            {isKannada
              ? 'ಸಂಕೀರ್ಣ ಸರ್ಕಾರಿ ಅರ್ಜಿಗಳು, ನಮೂನೆಗಳು ಮತ್ತು ವೆಬ್‌ಪುಟಗಳನ್ನು ಧ್ವನಿಯ ಮೂಲಕ ಅರ್ಥಮಾಡಿಕೊಳ್ಳಿ, ನ್ಯಾವಿಗೇಟ್ ಮಾಡಿ ಮತ್ತು ಸುಲಭವಾಗಿ ಭರ್ತಿ ಮಾಡಿ.'
              : 'Make any digital experience easier to access. Relay analyzes complex government portals and forms, guiding blind, low-vision, and everyday citizens through natural voice conversations.'}
          </p>

          {/* CTA Button Group */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Link
              to="/demo"
              className="w-full sm:w-auto px-7 py-3.5 rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-base shadow-lg shadow-emerald-700/25 flex items-center justify-center gap-2.5 transition transform hover:-translate-y-0.5 focus:outline-none focus:ring-4 focus:ring-emerald-500/30"
            >
              <span>{isKannada ? 'ಲೈವ್ ಡೆಮೊ ಪ್ರಯತ್ನಿಸಿ' : 'Try Live Citizen Demo'}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <button
              onClick={handleHearIntroduction}
              className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 font-semibold text-base shadow-sm flex items-center justify-center gap-2.5 transition focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <Volume2 className="w-5 h-5 text-emerald-600" />
              <span>{isKannada ? 'ಪರಿಚಯವನ್ನು ಆಲಿಸಿ' : 'Hear Audio Intro'}</span>
            </button>
          </div>

          {/* Trust Guarantees */}
          <div className="pt-8 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-medium text-slate-500 max-w-3xl mx-auto border-t border-slate-200/80">
            <div className="flex items-center justify-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Kannada & English</span>
            </div>
            <div className="flex items-center justify-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Screen Reader Friendly</span>
            </div>
            <div className="flex items-center justify-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Zero CAPTCHA Bypass</span>
            </div>
            <div className="flex items-center justify-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Explicit Confirmation</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
