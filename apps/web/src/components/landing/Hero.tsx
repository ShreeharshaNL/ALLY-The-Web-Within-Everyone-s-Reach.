import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, Volume2, Square, CheckCircle2, Shield, Eye, Mic } from 'lucide-react';
import { useAccessibility } from '../../context/AccessibilityContext';

export const Hero: React.FC = () => {
  const { preferences, speak } = useAccessibility();
  const isKannada = preferences.preferredSpeechLang === 'kn-IN';

  const handleHearIntroduction = () => {
    const text = isKannada
      ? 'ನಮಸ್ಕಾರ! ಅಲೈ (ALLY) ಗೆ ಸುಸ್ವಾಗತ. ಎಲ್ಲರ ಕೈಗೆಟುಕುವ ಅಂತರ್ಜಾಲ. ಸಂಕೀರ್ಣ ವೆಬ್‌ಸೈಟ್‌ಗಳನ್ನು ಧ್ವನಿಯ ಮೂಲಕ ಸುಲಭವಾಗಿ ಬಳಸಿ.'
      : "Welcome to ALLY. The Web, Within Everyone's Reach. An intelligent voice accessibility companion for all web forms.";
    speak(text);
  };

  const handleStopAudio = () => {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
  };

  return (
    <section className="relative overflow-hidden pt-12 pb-20 lg:pt-16 lg:pb-24 bg-gradient-to-b from-[#0b1329] via-[#030712] to-[#030712] text-white">
      {/* Glow Effects */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-full overflow-hidden pointer-events-none -z-10">
        <div className="absolute -top-40 right-0 w-[500px] h-[500px] bg-emerald-500/15 rounded-full blur-3xl" />
        <div className="absolute top-60 -left-20 w-[400px] h-[400px] bg-teal-500/10 rounded-full blur-3xl" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Column (Text & CTAs) */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-emerald-950/80 border border-emerald-500/40 text-emerald-400 text-xs font-bold shadow-lg shadow-emerald-950/50 backdrop-blur-md">
              <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
              <span>{isKannada ? 'ಭಾರತೀಯ ನಾಗರಿಕ ಸೇವೆಗಳಿಗಾಗಿ ಎಐ ಪ್ರವೇಶಸಾಧ್ಯತಾ ಸಹಾಯಕ' : 'AI Accessibility Assistant for Indian Digital Portals'}</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white leading-[1.1]">
              {isKannada ? (
                <>
                  ಎಲ್ಲರ ಕೈಗೆಟುಕುವ <br />
                  <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent">
                    ಅಂತರ್ಜಾಲ.
                  </span>
                </>
              ) : (
                <>
                  The Web, Within <br />
                  <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent">
                    Everyone's Reach.
                  </span>
                </>
              )}
            </h1>

            <p className="text-base sm:text-lg text-slate-300 max-w-xl leading-relaxed font-normal">
              {isKannada
                ? 'ದೃಷ್ಟಿಹೀನ ಮತ್ತು ಸಾಮಾನ್ಯ ನಾಗರಿಕರಿಗೆ ಸಂಕೀರ್ಣ ಸರ್ಕಾರಿ ಅರ್ಜಿಗಳು ಹಾಗೂ ಗೂಗಲ್ ಫಾರ್ಮ್‌ಗಳನ್ನು ಧ್ವನಿಯ ಮೂಲಕ ಅರ್ಥಮಾಡಿಕೊಳ್ಳಲು ಮತ್ತು ಸುಲಭವಾಗಿ ಭರ್ತಿ ಮಾಡಲು ಸಹಾಯ ಮಾಡುತ್ತದೆ.'
                : 'Empowering blind, low-vision, and everyday citizens to understand, navigate, and complete complex online forms and portals using natural voice in English and Kannada.'}
            </p>

            {/* Buttons */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3.5 pt-2">
              <Link
                to="/demo"
                className="px-7 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-black font-extrabold text-sm shadow-xl shadow-emerald-500/20 flex items-center justify-center gap-2 transition transform hover:-translate-y-0.5"
              >
                <span>{isKannada ? 'ಲೈವ್ ಡೆಮೊ ಪೋರ್ಟಲ್' : 'Launch Citizen Demo Portal'}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <button
                onClick={handleHearIntroduction}
                className="px-6 py-3.5 rounded-2xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700/80 text-white font-bold text-sm flex items-center justify-center gap-2 transition"
              >
                <Volume2 className="w-4 h-4 text-emerald-400" />
                <span>{isKannada ? 'ಪರಿಚಯ ಆಲಿಸಿ' : 'Hear Audio Intro'}</span>
              </button>

              <button
                onClick={handleStopAudio}
                className="px-4 py-3.5 rounded-2xl bg-rose-950/60 hover:bg-rose-900 border border-rose-800/60 text-rose-300 font-bold text-sm flex items-center justify-center gap-2 transition"
              >
                <Square className="w-3.5 h-3.5 fill-rose-400 text-rose-400" />
                <span>Stop</span>
              </button>
            </div>

            {/* Trust points */}
            <div className="pt-4 flex flex-wrap items-center justify-center lg:justify-start gap-5 text-xs font-semibold text-slate-400">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" /> English & Kannada (ಕನ್ನಡ)
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Google Forms & State Portals
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Zero CAPTCHA / OTP Bypass
              </span>
            </div>
          </div>

          {/* Right Column: Authentic Human Citizen Photograph Card */}
          <div className="lg:col-span-5 relative">
            <div className="relative rounded-3xl overflow-hidden border border-slate-700/80 shadow-2xl bg-slate-900 group">
              <img
                src="/assets/citizen-student.jpg"
                alt="Indian citizen student using ALLY accessible assistant"
                className="w-full h-[400px] sm:h-[460px] object-cover object-center group-hover:scale-105 transition duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent flex items-end p-6">
                <div className="bg-slate-900/90 backdrop-blur-md rounded-2xl p-4 border border-slate-700/80 w-full space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                      <Mic className="w-3.5 h-3.5 animate-pulse" /> Voice Active
                    </span>
                    <span className="text-[10px] font-mono bg-emerald-950 text-emerald-300 px-2 py-0.5 rounded border border-emerald-800">
                      Bilingual STT / TTS
                    </span>
                  </div>
                  <p className="text-xs text-slate-200 font-medium">
                    "Fill my scholarship application form in Kannada."
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
