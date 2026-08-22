import React, { useState } from 'react';
import { Mic, Volume2, Sparkles, Check, ArrowRight, RotateCcw, AlertTriangle, ShieldCheck } from 'lucide-react';
import { useAccessibility } from '../../context/AccessibilityContext';

export const VoicePlayground: React.FC = () => {
  const { preferences, speak } = useAccessibility();
  const isKannada = preferences.preferredSpeechLang === 'kn-IN';

  const [stepIndex, setStepIndex] = useState<number>(0);
  const [formData, setFormData] = useState({
    fullName: '',
    dob: '',
    district: '',
    phone: ''
  });
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const [showConfirmModal, setShowConfirmModal] = useState<boolean>(false);

  const steps = [
    {
      field: 'fullName',
      label: isKannada ? 'ಅರ್ಜಿದಾರರ ಪೂರ್ಣ ಹೆಸರು' : 'Applicant Full Name',
      questionEn: 'What is your full legal name?',
      questionKn: 'ದಯವಿಟ್ಟು ನಿಮ್ಮ ಪೂರ್ಣ ಹೆಸರನ್ನು ತಿಳಿಸಿ.',
      sampleAnswer: 'Rahul Kumar',
      type: 'text'
    },
    {
      field: 'dob',
      label: isKannada ? 'ಜನ್ಮ ದಿನಾಂಕ' : 'Date of Birth',
      questionEn: 'What is your date of birth?',
      questionKn: 'ನಿಮ್ಮ ಜನ್ಮ ದಿನಾಂಕವನ್ನು ತಿಳಿಸಿ.',
      sampleAnswer: '2000-03-12',
      type: 'date'
    },
    {
      field: 'district',
      label: isKannada ? 'ಜಿಲ್ಲೆ' : 'District',
      questionEn: 'Which district do you reside in?',
      questionKn: 'ನಿಮ್ಮ ಜಿಲ್ಲೆ ಯಾವುದು?',
      sampleAnswer: 'Mysuru',
      type: 'select'
    },
    {
      field: 'phone',
      label: isKannada ? 'ಮೊಬೈಲ್ ಸಂಖ್ಯೆ' : 'Mobile Number',
      questionEn: 'Please provide your 10-digit mobile number for status updates.',
      questionKn: 'ದಯವಿಟ್ಟು 10 ಅಂಕಿಗಳ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ತಿಳಿಸಿ.',
      sampleAnswer: '9876543210',
      type: 'tel'
    }
  ];

  const startSimulation = () => {
    setStepIndex(0);
    setIsSubmitted(false);
    setShowConfirmModal(false);
    setFormData({
      fullName: '',
      dob: '',
      district: '',
      phone: ''
    });
    const prompt = isKannada ? steps[0].questionKn : steps[0].questionEn;
    speak(prompt);
  };

  const handleApplyAnswer = (answer: string) => {
    const currentField = steps[stepIndex].field;
    setFormData((prev) => ({ ...prev, [currentField]: answer }));

    if (stepIndex < steps.length - 1) {
      const nextIndex = stepIndex + 1;
      setStepIndex(nextIndex);
      const nextPrompt = isKannada ? steps[nextIndex].questionKn : steps[nextIndex].questionEn;
      setTimeout(() => speak(nextPrompt), 400);
    } else {
      setShowConfirmModal(true);
      const confirmPrompt = isKannada
        ? 'ಎಲ್ಲಾ ವಿವರಗಳನ್ನು ನಮೂದಿಸಲಾಗಿದೆ. ನಾನು ಈ ಅರ್ಜಿಯನ್ನು ಸಲ್ಲಿಸಬೇಕೇ?'
        : 'All fields have been filled. Would you like me to submit this application?';
      setTimeout(() => speak(confirmPrompt), 400);
    }
  };

  const handleConfirmSubmit = () => {
    setShowConfirmModal(false);
    setIsSubmitted(true);
    const msg = isKannada ? 'ಅರ್ಜಿಯನ್ನು ಯಶಸ್ವಿಯಾಗಿ ಸಲ್ಲಿಸಲಾಗಿದೆ!' : 'Application submitted successfully with your explicit consent!';
    speak(msg);
  };

  return (
    <section className="py-24 bg-[#030712] text-white relative overflow-hidden border-b border-slate-800" id="interactive-demo">
      {/* Authentic Abstract Dark Grid Image Background */}
      <div className="absolute inset-0 z-0 opacity-25 pointer-events-none overflow-hidden">
        <img
          src="/assets/dark-grid.jpg"
          alt="Abstract Dark Grid Backdrop"
          className="w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#030712] via-transparent to-[#030712]" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-950 border border-emerald-800 text-emerald-400 text-xs font-mono font-bold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>INTERACTIVE VOICE SANDBOX</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
            {isKannada ? 'ಅಲೈ (ALLY) ನೈಜ ಧ್ವನಿ ಸಂಭಾಷಣೆಯನ್ನು ಪರೀಕ್ಷಿಸಿ' : 'Conversational Voice Form Filling Sandbox'}
          </h2>
          <p className="text-slate-400 text-sm sm:text-base leading-relaxed">
            {isKannada
              ? 'ಕೆಳಗಿನ ಸಿಮ್ಯುಲೇಟರ್‌ನಲ್ಲಿ ಅಲೈ ಹೇಗೆ ವೆಬ್‌ಪುಟದ ಪ್ರಶ್ನೆಗಳನ್ನು ಕೇಳುತ್ತದೆ ಮತ್ತು ನಮೂನೆ ಭರ್ತಿ ಮಾಡುತ್ತದೆ ಎಂಬುದನ್ನು ಪರಿಶೀಲಿಸಿ.'
              : 'Experience how ALLY reads fields aloud, records your voice answers, and protects sensitive actions with mandatory confirmation.'}
          </p>
        </div>

        {/* Golden Ratio (38.2% / 61.8%) Interactive Sandbox Container */}
        <div className="max-w-5xl mx-auto bg-[#0b1329]/90 rounded-3xl border border-slate-700/80 p-6 sm:p-10 shadow-2xl backdrop-blur-xl">
          <div className="flex flex-col lg:flex-row gap-8 items-stretch">
            
            {/* Minor Column (38.2%): Voice Assistant Console */}
            <div className="w-full lg:w-[38.2%] flex flex-col items-center text-center justify-between p-6 bg-[#050914] rounded-2xl border border-slate-800 space-y-5">
              <div className="space-y-3 flex flex-col items-center">
                <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center shadow-lg">
                  <Mic className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-white">ALLY Companion</h3>
                  <span className="text-xs font-mono text-emerald-400">
                    {isKannada ? 'ಕನ್ನಡ (kn-IN) ಧ್ವನಿ ಸಕ್ರಿಯ' : 'English (en-IN) Active'}
                  </span>
                </div>
              </div>

              {/* Spoken Speech Box */}
              <div className="w-full bg-slate-900/80 p-4 rounded-xl border border-slate-800 text-xs text-slate-300 min-h-[70px] flex items-center justify-center font-mono">
                {!showConfirmModal && !isSubmitted && (
                  <span>"{isKannada ? steps[stepIndex].questionKn : steps[stepIndex].questionEn}"</span>
                )}
                {showConfirmModal && (
                  <span className="text-amber-300 font-semibold">
                    "{isKannada ? 'ನಾನು ಈ ಫಾರ್ಮ್ ಅನ್ನು ಸಲ್ಲಿಸಬೇಕೇ?' : 'Would you like me to submit this application?'}"
                  </span>
                )}
                {isSubmitted && (
                  <span className="text-emerald-400 font-semibold">
                    ✓ "{isKannada ? 'ಅರ್ಜಿಯನ್ನು ಸಲ್ಲಿಸಲಾಗಿದೆ.' : 'Application submitted successfully.'}"
                  </span>
                )}
              </div>

              {/* Action Utterances */}
              {!isSubmitted && !showConfirmModal && (
                <div className="w-full space-y-2">
                  <button
                    onClick={() => handleApplyAnswer(steps[stepIndex].sampleAnswer)}
                    className="w-full py-3 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-extrabold text-xs flex items-center justify-center gap-2 shadow-lg transition"
                  >
                    <span>🗣️ Speak: "{steps[stepIndex].sampleAnswer}"</span>
                  </button>
                </div>
              )}

              {showConfirmModal && (
                <div className="w-full flex gap-2">
                  <button
                    onClick={handleConfirmSubmit}
                    className="flex-1 py-2.5 px-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-extrabold text-xs transition"
                  >
                    ✓ {isKannada ? 'ಸಲ್ಲಿಸಿ' : 'Confirm'}
                  </button>
                  <button
                    onClick={() => setShowConfirmModal(false)}
                    className="flex-1 py-2.5 px-3 rounded-xl bg-slate-800 text-slate-300 hover:bg-slate-700 font-bold text-xs transition"
                  >
                    ✕ {isKannada ? 'ರದ್ದು' : 'Cancel'}
                  </button>
                </div>
              )}

              <button
                onClick={startSimulation}
                className="text-xs text-slate-400 hover:text-white flex items-center gap-1.5 transition font-mono"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Restart Simulation
              </button>
            </div>

            {/* Major Column (61.8%): Real-time Form Fields */}
            <div className="w-full lg:w-[61.8%] space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <span className="text-xs font-mono font-bold text-slate-400 uppercase">Simulated Citizen Form</span>
                <span className="text-xs font-mono text-emerald-400">Step {stepIndex + 1} of {steps.length}</span>
              </div>

              <div className="space-y-3">
                {steps.map((s, idx) => (
                  <div
                    key={idx}
                    className={`p-4 rounded-2xl border transition-all ${
                      idx === stepIndex && !isSubmitted
                        ? 'border-amber-400 bg-amber-950/20 shadow-lg shadow-amber-500/10'
                        : formData[s.field as keyof typeof formData]
                        ? 'border-emerald-500/40 bg-emerald-950/10'
                        : 'border-slate-800 bg-[#050914]'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-bold text-slate-300">{s.label}</span>
                      {formData[s.field as keyof typeof formData] && (
                        <span className="text-emerald-400 font-mono text-[10px] flex items-center gap-1">
                          <Check className="w-3 h-3" /> Recorded
                        </span>
                      )}
                    </div>
                    <div className="text-sm font-mono text-white">
                      {formData[s.field as keyof typeof formData] || (
                        <span className="text-slate-600 italic">Awaiting voice entry...</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      </div>
    </section>
  );
};
