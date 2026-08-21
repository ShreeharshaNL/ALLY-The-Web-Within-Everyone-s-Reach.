import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Volume2,
  Square,
  CheckCircle2,
  Play,
  RotateCcw,
  Sparkles,
  Shield,
  Eye
} from 'lucide-react';
import { useAccessibility } from '../../context/AccessibilityContext';

export const Hero: React.FC = () => {
  const { preferences, speak } = useAccessibility();
  const isKannada = preferences.preferredSpeechLang === 'kn-IN';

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
    <section className="relative overflow-hidden pt-14 pb-24 lg:pt-20 lg:pb-32 bg-[#030712] text-white">
      {/* 1. Authentic Abstract Dark Mesh Image Background with Subtle Gradient Vignette */}
      <div className="absolute inset-0 z-0 opacity-40 pointer-events-none overflow-hidden">
        <img
          src="/assets/dark-mesh.jpg"
          alt="Abstract Dark Mesh Texture"
          className="w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#030712] via-[#030712]/60 to-[#030712]/90" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Golden Ratio (61.8% / 38.2%) Two-Column Layout */}
        <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-14">
          
          {/* Major Column (61.8% Proportion) */}
          <div className="w-full lg:w-[61.8%] space-y-7 text-center lg:text-left">
            
            {/* Harmonic Eyebrow Tag */}
            <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-[#0b1329]/90 border border-emerald-500/30 text-emerald-400 text-xs font-bold shadow-lg backdrop-blur-md">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="font-mono uppercase tracking-widest text-[11px]">
                {isKannada ? 'ಭಾರತೀಯ ನಾಗರಿಕ ಸೇವೆಗಳಿಗಾಗಿ ಎಐ ಪ್ರವೇಶಸಾಧ್ಯತಾ ವೇದಿಕೆ' : 'AI Accessibility Platform for Indian Portals'}
              </span>
            </div>

            {/* Harmonic H1 Typography (Golden Ratio Scale 60px / 3.75rem) */}
            <h1 className="text-4xl sm:text-5xl lg:text-[3.75rem] font-black tracking-tight text-white leading-[1.08]">
              {isKannada ? (
                <>
                  ಎಲ್ಲರ ಕೈಗೆಟುಕುವ <br />
                  <span className="text-emerald-400">
                    ಅಂತರ್ಜಾಲ.
                  </span>
                </>
              ) : (
                <>
                  The Web, Within <br />
                  <span className="text-emerald-400">
                    Everyone's Reach.
                  </span>
                </>
              )}
            </h1>

            {/* Body Copy - Concise & Direct */}
            <p className="text-base sm:text-lg text-slate-300 max-w-xl leading-relaxed font-normal">
              {isKannada
                ? 'ಗೂಗಲ್ ಫಾರ್ಮ್‌ಗಳು ಮತ್ತು ಸರ್ಕಾರಿ ಪೋರ್ಟಲ್‌ಗಳನ್ನು ಧ್ವನಿಯ ಮೂಲಕ ಸುಲಭವಾಗಿ ಭರ್ತಿ ಮಾಡಿ.'
                : 'Conversational voice assistant for filling Google Forms and public citizen portals in English and Kannada.'}
            </p>

            {/* Action CTAs */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-2">
              <Link
                to="/demo"
                className="px-8 py-4 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-black font-extrabold text-sm shadow-xl shadow-emerald-500/20 flex items-center justify-center gap-2.5 transition transform hover:-translate-y-0.5"
              >
                <span>{isKannada ? 'ಲೈವ್ ಡೆಮೊ ಪೋರ್ಟಲ್' : 'Launch Citizen Demo Portal'}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <button
                onClick={handleHearIntroduction}
                className="px-6 py-4 rounded-2xl bg-[#0b1329]/90 hover:bg-[#111c38] border border-slate-700/80 text-white font-bold text-sm flex items-center justify-center gap-2.5 transition backdrop-blur-md"
              >
                <Volume2 className="w-4 h-4 text-emerald-400" />
                <span>{isKannada ? 'ಪರಿಚಯ ಆಲಿಸಿ' : 'Hear Audio Intro'}</span>
              </button>

              <button
                onClick={handleStopAudio}
                className="px-5 py-4 rounded-2xl bg-rose-950/70 hover:bg-rose-900 border border-rose-800/80 text-rose-300 font-bold text-sm flex items-center justify-center gap-2 transition"
              >
                <Square className="w-3.5 h-3.5 fill-rose-400 text-rose-400" />
                <span>Stop</span>
              </button>
            </div>

            {/* Trust Metrics */}
            <div className="pt-4 flex flex-wrap items-center justify-center lg:justify-start gap-6 text-xs font-semibold text-slate-400 font-mono">
              <span className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" /> English & Kannada (ಕನ್ನಡ)
              </span>
              <span className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Google Forms & State Portals
              </span>
              <span className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Zero Security Bypass
              </span>
            </div>
          </div>

          {/* Minor Column (38.2% Proportion): Precision Voice Console */}
          <div className="w-full lg:w-[38.2%]">
            <div className="rounded-3xl bg-[#0b1329]/90 border border-slate-700/90 p-6 sm:p-7 shadow-2xl backdrop-blur-xl relative overflow-hidden space-y-5">
              
              {/* Header Bar */}
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div className="flex items-center gap-2.5">
                  <div className={`w-2.5 h-2.5 rounded-full ${simState === 'listening' ? 'bg-rose-500 animate-ping' : simState === 'speaking' ? 'bg-cyan-400 animate-pulse' : 'bg-emerald-400'}`} />
                  <span className="text-xs font-mono font-bold text-white uppercase tracking-wider">
                    {simState === 'listening' ? 'Listening...' : simState === 'speaking' ? 'Speaking...' : 'ALLY Voice Console'}
                  </span>
                </div>
                <span className="text-[10px] font-mono font-bold bg-emerald-950 text-emerald-400 border border-emerald-800/80 px-2.5 py-0.5 rounded-full">
                  Gemini 1.5 Flash
                </span>
              </div>

              {/* Soundwave Oscilloscope */}
              <div className="h-14 bg-[#050914] rounded-2xl border border-slate-800 p-3 flex items-center justify-center gap-1.5 overflow-hidden">
                {[12, 24, 40, 18, 32, 48, 20, 36, 14, 28, 44, 22, 38, 16, 30, 42, 20, 34, 12].map((height, i) => (
                  <div
                    key={i}
                    style={{
                      height: simState !== 'idle' ? `${Math.max(6, (height * (i % 2 === 0 ? 1 : 0.7)))}px` : '6px',
                      transition: 'height 0.15s ease-in-out'
                    }}
                    className={`w-1.5 rounded-full ${simState === 'listening' ? 'bg-rose-400' : simState === 'speaking' ? 'bg-cyan-400' : 'bg-emerald-500/40'}`}
                  />
                ))}
              </div>

              {/* Step Flow Preview */}
              <div className="space-y-2.5 font-mono text-xs">
                <div className="text-[11px] text-slate-400 flex items-center justify-between">
                  <span>Citizen Form Automation</span>
                  <span className="text-emerald-400 font-bold">Step {activeStep} of 3</span>
                </div>

                <div className={`p-3 rounded-xl border transition ${activeStep === 1 ? 'border-amber-400 bg-amber-950/20 shadow-lg shadow-amber-500/10' : 'border-slate-800 bg-[#050914]'}`}>
                  <div className="text-[10px] text-slate-500 uppercase">Field 1: Date of Birth</div>
                  <div className="text-white font-bold">{activeStep === 1 && spokenText.includes('2000') ? '12/03/2000' : '15/08/1998'}</div>
                </div>

                <div className={`p-3 rounded-xl border transition ${activeStep === 2 ? 'border-amber-400 bg-amber-950/20 shadow-lg shadow-amber-500/10' : 'border-slate-800 bg-[#050914]'}`}>
                  <div className="text-[10px] text-slate-500 uppercase">Field 2: Gender</div>
                  <div className="text-slate-300 font-bold">{activeStep === 2 ? 'Pending Voice Choice...' : 'Male (ಪುರುಷ)'}</div>
                </div>
              </div>

              {/* Interactive Speech Output */}
              <div className="bg-[#050914] rounded-2xl p-4 border border-slate-800 space-y-2 text-xs font-mono">
                {spokenText ? (
                  <div className="text-emerald-300">
                    <span className="text-slate-500">Citizen:</span> "{spokenText}"
                  </div>
                ) : (
                  <div className="text-slate-500 italic">Click below to test conversational recovery...</div>
                )}

                {assistantText && (
                  <div className="text-cyan-300 bg-cyan-950/40 p-2.5 rounded-xl border border-cyan-800/40">
                    <span className="text-cyan-400 font-bold">ALLY:</span> "{assistantText}"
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
                  className="px-4 py-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition"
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
