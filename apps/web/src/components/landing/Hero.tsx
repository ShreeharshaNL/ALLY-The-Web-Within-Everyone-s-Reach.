import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Volume2,
  Square,
  CheckCircle2,
  Play,
  RotateCcw
} from 'lucide-react';
import { useAccessibility } from '../../context/AccessibilityContext';

export const Hero: React.FC = () => {
  const { preferences, speak } = useAccessibility();
  const isKannada = preferences.preferredSpeechLang === 'kn-IN';
  const isLight = preferences.theme === 'light';

  const [simState, setSimState] = useState<'idle' | 'listening' | 'speaking'>('idle');
  const [activeStep, setActiveStep] = useState<number>(1);
  const [spokenText, setSpokenText] = useState('');
  const [assistantText, setAssistantText] = useState('');

  const handleHearIntroduction = () => {
    const text = isKannada
      ? 'ನಮಸ್ಕಾರ! ಅಲೈ (ALLY) ಗೆ ಸುಸ್ವಾಗತ. ಎಲ್ಲರ ಕೈಗೆಟುಕುವ ಅಂತರ್ಜಾಲ. ಸಂಕೀರ್ಣ ವೆಬ್‌ಸೈಟ್‌ಗಳನ್ನು ಧ್ವನಿಯ ಮೂಲಕ ಸುಲಭವಾಗಿ ಬಳಸಿ.'
      : "Welcome to ALLY. The Web, Within Everyone's Reach. An intelligent voice accessibility assistant for all web forms.";
    speak(text);
  };

  const handleStopAudio = () => {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setSimState('idle');
    setSpokenText('');
    setAssistantText('');
  };

  const runLiveSimulation = () => {
    setSimState('listening');
    setSpokenText(isKannada ? 'ನನ್ನ ಹೆಸರು ರಾಹುಲ್ ಕುಮಾರ್, ಜನ್ಮ ದಿನಾಂಕ 15 ಆಗಸ್ಟ್ 1998' : 'My name is Rahul Kumar, Date of Birth 15th August 1998');
    setActiveStep(1);

    setTimeout(() => {
      setSimState('speaking');
      setAssistantText(
        isKannada
          ? 'ರಾಹುಲ್ ಕುಮಾರ್ ಅವರೇ, ಹೆಸರು ಮತ್ತು ಜನ್ಮ ದಿನಾಂಕ ನಮೂದಿಸಲಾಗಿದೆ. ನಿಮ್ಮ ಲಿಂಗವನ್ನು ಆಯ್ಕೆ ಮಾಡಿ: ಪುರುಷ, ಮಹಿಳೆ ಅಥವಾ ಇತರೆ?'
          : 'Recorded: Rahul Kumar and 15/08/1998. What is your gender: Male, Female, or Other?'
      );
      setActiveStep(2);
      speak(
        isKannada
          ? 'ಹೆಸರು ಮತ್ತು ಜನ್ಮ ದಿನಾಂಕ ನಮೂದಿಸಲಾಗಿದೆ. ನಿಮ್ಮ ಲಿಂಗವನ್ನು ಆಯ್ಕೆ ಮಾಡಿ.'
          : 'Name and date of birth recorded. Please state your gender.'
      );

      setTimeout(() => {
        setSpokenText(isKannada ? 'ತಪ್ಪಾಗಿದೆ, ಜನ್ಮ ದಿನಾಂಕ 12 ಮಾರ್ಚ್ 2000' : 'Wrong date, go back to Date of Birth: 12th March 2000');
        setTimeout(() => {
          setAssistantText(
            isKannada
              ? 'ಜನ್ಮ ದಿನಾಂಕವನ್ನು 12/03/2000 ಕ್ಕೆ ಸರಿಪಡಿಸಲಾಗಿದೆ. ಮುಂದಿನ ಕ್ಷೇತ್ರಕ್ಕೆ ಮುಂದುವರಿಯೋಣ.'
              : 'Corrected Date of Birth to 12/03/2000. Advancing to next field.'
          );
          setActiveStep(1);
          setSimState('idle');
        }, 2000);
      }, 3500);
    }, 1800);
  };

  return (
    <section
      className={`relative overflow-hidden pt-14 pb-24 lg:pt-20 lg:pb-32 transition-colors bg-transparent ${
        isLight ? 'text-slate-900' : 'text-white'
      }`}
    >
      {/* Transparent Hero Container (Uses Global Fixed ALLY Logo Background) */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Golden Ratio (61.8% / 38.2%) Two-Column Layout */}
        <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-14">
          
          {/* Major Column (61.8% Proportion) */}
          <div className="w-full lg:w-[61.8%] space-y-7 text-center lg:text-left">
            
            {/* Prominent Eyebrow Tag with ALLY Logo */}
            <div
              className={`inline-flex items-center gap-3 px-4 py-2 rounded-2xl text-xs font-bold shadow-md backdrop-blur-md ${
                isLight
                  ? 'bg-white border border-emerald-300 text-emerald-800'
                  : 'bg-[#0b1329]/95 border border-emerald-500/40 text-emerald-400'
              }`}
            >
              <div className="w-6 h-6 rounded-full overflow-hidden bg-emerald-500/10 shadow-sm flex items-center justify-center shrink-0 border border-emerald-500/40 p-0.5">
                <img src="/image.png" alt="ALLY" className="w-full h-full object-contain" />
              </div>
              <span className="font-mono uppercase tracking-wider text-[11px]">
                {isKannada ? 'ಅಲೈ (ALLY) • ಭಾರತೀಯ ಸೇವೆಗಳಿಗಾಗಿ ಎಐ ಪ್ರವೇಶಸಾಧ್ಯತಾ ವೇದಿಕೆ' : 'ALLY • AI Accessibility & Portal Reader'}
              </span>
            </div>

            {/* Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-[3.75rem] font-black tracking-tight leading-[1.08]">
              {isKannada ? (
                <>
                  ಎಲ್ಲರ ಕೈಗೆಟುಕುವ <br />
                  <span className={isLight ? 'text-emerald-700' : 'text-emerald-400'}>
                    ಅಂತರ್ಜಾಲ.
                  </span>
                </>
              ) : (
                <>
                  The Web, Within <br />
                  <span className={isLight ? 'text-emerald-700' : 'text-emerald-400'}>
                    Everyone's Reach.
                  </span>
                </>
              )}
            </h1>

            {/* Punchy Body Copy */}
            <p className={`text-base sm:text-lg max-w-xl leading-relaxed font-normal ${isLight ? 'text-slate-600' : 'text-slate-300'}`}>
              {isKannada
                ? 'ಗೂಗಲ್ ಫಾರ್ಮ್‌ಗಳು ಮತ್ತು ಸರ್ಕಾರಿ ಪೋರ್ಟಲ್‌ಗಳನ್ನು ಧ್ವನಿಯ ಮೂಲಕ ಸುಲಭವಾಗಿ ಭರ್ತಿ ಮಾಡಿ.'
                : 'Conversational voice assistant for filling Google Forms and public citizen portals in English and Kannada.'}
            </p>

            {/* Action CTAs */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-2">
              <a
                href="#install"
                className="px-8 py-4 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-black font-extrabold text-sm shadow-xl shadow-emerald-500/20 flex items-center justify-center gap-2.5 transition transform hover:-translate-y-0.5"
              >
                <span>{isKannada ? 'Chrome ವಿಸ್ತರಣೆ ಪಡೆಯಿರಿ' : 'Download Chrome Extension'}</span>
                <ArrowRight className="w-4 h-4" />
              </a>

              <a
                href="https://github.com/ShreeharshaNL/ally-extension"
                target="_blank"
                rel="noopener noreferrer"
                className={`px-6 py-4 rounded-2xl border font-bold text-sm flex items-center justify-center gap-2.5 transition backdrop-blur-md ${
                  isLight
                    ? 'bg-white hover:bg-slate-100 border-slate-300 text-slate-800 shadow-sm'
                    : 'bg-[#0b1329]/90 hover:bg-[#111c38] border-slate-700/80 text-white'
                }`}
              >
                <span>GitHub Repo</span>
              </a>

              <button
                onClick={handleHearIntroduction}
                className={`px-5 py-4 rounded-2xl border font-bold text-sm flex items-center justify-center gap-2 transition backdrop-blur-md ${
                  isLight
                    ? 'bg-white hover:bg-slate-100 border-slate-300 text-slate-800 shadow-sm'
                    : 'bg-[#0b1329]/90 hover:bg-[#111c38] border-slate-700/80 text-white'
                }`}
              >
                <Volume2 className="w-4 h-4 text-emerald-500" />
                <span>{isKannada ? 'ಆಲಿಸಿ' : 'Audio Intro'}</span>
              </button>

              <button
                onClick={handleStopAudio}
                className="p-4 rounded-2xl bg-rose-950/70 hover:bg-rose-900 border border-rose-800/80 text-rose-300 font-bold text-sm flex items-center justify-center transition"
                title="Stop Audio"
              >
                <Square className="w-3.5 h-3.5 fill-rose-400 text-rose-400" />
              </button>
            </div>

            {/* Trust Metrics */}
            <div className={`pt-4 flex flex-wrap items-center justify-center lg:justify-start gap-6 text-xs font-semibold font-mono ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
              <span className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" /> English & Kannada (ಕನ್ನಡ)
              </span>
              <span className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Google Forms & State Portals
              </span>
              <span className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Zero Security Bypass
              </span>
            </div>
          </div>

          {/* Minor Column (38.2% Proportion): Precision Voice Console */}
          <div className="w-full lg:w-[38.2%]">
            <div
              className={`rounded-3xl border p-6 sm:p-7 shadow-2xl backdrop-blur-xl relative overflow-hidden space-y-5 ${
                isLight ? 'bg-white/90 border-slate-200 text-slate-900' : 'bg-[#0b1329]/90 border-slate-700/90 text-white'
              }`}
            >
              {/* Header Bar */}
              <div className={`flex items-center justify-between border-b pb-4 ${isLight ? 'border-slate-200' : 'border-slate-800'}`}>
                <div className="flex items-center gap-2.5">
                  <div className="w-6 h-6 rounded-full overflow-hidden bg-emerald-500/10 shadow-sm flex items-center justify-center shrink-0 border border-emerald-500/40 p-0.5">
                    <img src="/image.png" alt="ALLY" className="w-full h-full object-contain" />
                  </div>
                  <div className={`w-2 h-2 rounded-full ${simState === 'listening' ? 'bg-rose-500 animate-ping' : simState === 'speaking' ? 'bg-cyan-400 animate-pulse' : 'bg-emerald-500'}`} />
                  <span className="text-xs font-mono font-bold uppercase tracking-wider">
                    {simState === 'listening' ? 'Listening...' : simState === 'speaking' ? 'Speaking...' : 'ALLY Voice Console'}
                  </span>
                </div>
                <span className="text-[10px] font-mono font-bold bg-emerald-500/10 text-emerald-500 border border-emerald-500/30 px-2.5 py-0.5 rounded-full">
                  Gemini 1.5 Flash
                </span>
              </div>

              {/* Soundwave Oscilloscope */}
              <div className={`h-14 rounded-2xl border p-3 flex items-center justify-center gap-1.5 overflow-hidden ${isLight ? 'bg-slate-100 border-slate-200' : 'bg-[#050914] border-slate-800'}`}>
                {[12, 24, 40, 18, 32, 48, 20, 36, 14, 28, 44, 22, 38, 16, 30, 42, 20, 34, 12].map((height, i) => (
                  <div
                    key={i}
                    style={{
                      height: simState !== 'idle' ? `${Math.max(6, (height * (i % 2 === 0 ? 1 : 0.7)))}px` : '6px',
                      transition: 'height 0.15s ease-in-out'
                    }}
                    className={`w-1.5 rounded-full ${simState === 'listening' ? 'bg-rose-500' : simState === 'speaking' ? 'bg-cyan-500' : 'bg-emerald-500/40'}`}
                  />
                ))}
              </div>

              {/* Step Flow Preview */}
              <div className="space-y-2.5 font-mono text-xs">
                <div className="text-[11px] text-slate-400 flex items-center justify-between">
                  <span>Citizen Form Automation</span>
                  <span className="text-emerald-500 font-bold">Step {activeStep} of 3</span>
                </div>

                <div
                  className={`p-3 rounded-xl border transition ${
                    activeStep === 1
                      ? 'border-amber-400 bg-amber-500/10 shadow-lg shadow-amber-500/10'
                      : isLight
                      ? 'border-slate-200 bg-slate-50'
                      : 'border-slate-800 bg-[#050914]'
                  }`}
                >
                  <div className="text-[10px] text-slate-400 uppercase">Field 1: Date of Birth</div>
                  <div className="font-bold">{activeStep === 1 && spokenText.includes('2000') ? '12/03/2000' : '15/08/1998'}</div>
                </div>

                <div
                  className={`p-3 rounded-xl border transition ${
                    activeStep === 2
                      ? 'border-amber-400 bg-amber-500/10 shadow-lg shadow-amber-500/10'
                      : isLight
                      ? 'border-slate-200 bg-slate-50'
                      : 'border-slate-800 bg-[#050914]'
                  }`}
                >
                  <div className="text-[10px] text-slate-400 uppercase">Field 2: Gender</div>
                  <div className="font-bold">{activeStep === 2 ? 'Pending Voice Choice...' : 'Male (ಪುರುಷ)'}</div>
                </div>
              </div>

              {/* Interactive Speech Output */}
              <div className={`rounded-2xl p-4 border space-y-2 text-xs font-mono ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-[#050914] border-slate-800'}`}>
                {spokenText ? (
                  <div className="text-emerald-600 dark:text-emerald-300">
                    <span className="text-slate-400">Citizen:</span> "{spokenText}"
                  </div>
                ) : (
                  <div className="text-slate-400 italic">Click below to test conversational recovery...</div>
                )}

                {assistantText && (
                  <div className="text-cyan-700 dark:text-cyan-300 bg-cyan-500/10 p-2.5 rounded-xl border border-cyan-500/20">
                    <span className="text-cyan-600 dark:text-cyan-400 font-bold">ALLY:</span> "{assistantText}"
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-3 pt-1">
                <button
                  onClick={runLiveSimulation}
                  disabled={simState !== 'idle'}
                  className="w-full py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-60 text-black font-extrabold text-xs flex items-center justify-center gap-2 transition shadow-lg shadow-emerald-500/20"
                >
                  <Play className="w-3.5 h-3.5 fill-black" />
                  <span>{simState !== 'idle' ? 'Testing Dialogue...' : 'Test Voice Conversation'}</span>
                </button>

                <button
                  onClick={handleStopAudio}
                  className={`px-4 py-3.5 rounded-xl border transition ${
                    isLight ? 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-700' : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'
                  }`}
                  title="Reset"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};
