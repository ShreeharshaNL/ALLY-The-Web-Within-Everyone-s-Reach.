import React, { useState } from 'react';
import { Mic, MicOff, Volume2, Sparkles, Check, ArrowRight, Play, RotateCcw, AlertTriangle } from 'lucide-react';
import { useAccessibility } from '../../context/AccessibilityContext';

export const VoicePlayground: React.FC = () => {
  const { preferences, speak } = useAccessibility();
  const isKannada = preferences.preferredSpeechLang === 'kn-IN';

  const [stepIndex, setStepIndex] = useState<number>(0);
  const [isListening, setIsListening] = useState<boolean>(false);
  const [transcript, setTranscript] = useState<string>('');
  const [formData, setFormData] = useState({
    fullName: '',
    dob: '',
    district: '',
    phone: '',
    agreed: false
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
    setFormData({ fullName: '', dob: '', district: '', phone: '', agreed: false });

    const q = isKannada ? steps[0].questionKn : steps[0].questionEn;
    speak(q);
  };

  const handleApplyAnswer = (value: string) => {
    const currentField = steps[stepIndex].field;
    const updated = { ...formData, [currentField]: value };
    setFormData(updated);
    setTranscript(value);

    const ack = isKannada
      ? `${steps[stepIndex].label} ದಾಖಲಿಸಲಾಗಿದೆ.`
      : `${steps[stepIndex].label} entered.`;
    speak(ack);

    if (stepIndex < steps.length - 1) {
      const nextIdx = stepIndex + 1;
      setStepIndex(nextIdx);
      setTimeout(() => {
        const nextQ = isKannada ? steps[nextIdx].questionKn : steps[nextIdx].questionEn;
        speak(nextQ);
      }, 700);
    } else {
      // Completed all fields -> Ask confirmation
      setTimeout(() => {
        setShowConfirmModal(true);
        const confirmMsg = isKannada
          ? 'ನಾನು ಎಲ್ಲಾ 4 ಕ್ಷೇತ್ರಗಳನ್ನು ಭರ್ತಿ ಮಾಡಿದ್ದೇನೆ. ನೀವು ಈ ಅರ್ಜಿಯನ್ನು ಸಲ್ಲಿಸಲು ಬಯಸುವಿರಾ?'
          : 'I have filled all fields. Would you like me to submit this application?';
        speak(confirmMsg);
      }, 800);
    }
  };

  const handleConfirmSubmit = () => {
    setShowConfirmModal(false);
    setIsSubmitted(true);
    const msg = isKannada ? 'ಅರ್ಜಿಯನ್ನು ಯಶಸ್ವಿಯಾಗಿ ಸಲ್ಲಿಸಲಾಗಿದೆ!' : 'Application submitted successfully with your explicit consent!';
    speak(msg);
  };

  return (
    <section className="py-16 bg-slate-900 text-white relative overflow-hidden" id="interactive-demo">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12 space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-950 border border-emerald-700 text-emerald-400 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Interactive Simulator</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            {isKannada ? 'ರಿಲೇ ನೈಜ ಧ್ವನಿ ಸಂಭಾಷಣೆಯನ್ನು ಅನುಭವಿಸಿ' : 'Experience Conversational Form Filling'}
          </h2>
          <p className="text-slate-400 text-sm sm:text-base">
            {isKannada
              ? 'ಕೆಳಗಿನ ಸಿಮ್ಯುಲೇಟರ್‌ನಲ್ಲಿ ರಿಲೇ ಹೇಗೆ ವೆಬ್‌ಪುಟದ ಪ್ರಶ್ನೆಗಳನ್ನು ಕೇಳುತ್ತದೆ ಮತ್ತು ಕ್ಷೇತ್ರಗಳನ್ನು ಭರ್ತಿ ಮಾಡುತ್ತದೆ ಎಂಬುದನ್ನು ಪರೀಕ್ಷಿಸಿ.'
              : 'Try Relay directly in your browser. Relay reads fields aloud in English or Kannada, accepts voice answers, and protects sensitive actions with confirmation.'}
          </p>
        </div>

        {/* Interactive Sandbox Container */}
        <div className="max-w-4xl mx-auto bg-slate-800/90 rounded-3xl border border-slate-700 p-6 sm:p-10 shadow-2xl backdrop-blur-xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left Col: Relay Voice Companion Avatar */}
            <div className="lg:col-span-5 flex flex-col items-center text-center space-y-4 p-6 bg-slate-900/80 rounded-2xl border border-slate-700/80">
              <div className="relative">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-400 flex items-center justify-center text-white shadow-lg animate-pulse-glow">
                  <Mic className="w-10 h-10" />
                </div>
                <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-emerald-500 border-2 border-slate-900" />
              </div>

              <div>
                <h3 className="font-bold text-lg text-white">Relay Companion</h3>
                <span className="text-xs text-emerald-400 font-medium">
                  {isKannada ? 'ಕನ್ನಡ ಧ್ವನಿ ಸಕ್ರಿಯ' : 'Indian English Voice Active'}
                </span>
              </div>

              {/* Spoken Speech Banner */}
              <div className="w-full bg-slate-800 p-3 rounded-xl border border-slate-700 text-xs text-slate-300 min-h-[60px] flex items-center justify-center italic">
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

              {/* Sample Quick Voice Utterances */}
              {!isSubmitted && !showConfirmModal && (
                <div className="w-full space-y-2 pt-2">
                  <span className="text-[11px] text-slate-400 block font-semibold uppercase tracking-wider">
                    Click to simulate voice input:
                  </span>
                  <button
                    onClick={() => handleApplyAnswer(steps[stepIndex].sampleAnswer)}
                    className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs flex items-center justify-center gap-2 shadow-md transition"
                  >
                    <span>🗣️ Speak: "{steps[stepIndex].sampleAnswer}"</span>
                  </button>
                </div>
              )}

              {/* Explicit Confirmation Actions */}
              {showConfirmModal && (
                <div className="w-full space-y-2 pt-2">
                  <div className="flex gap-2">
                    <button
                      onClick={handleConfirmSubmit}
                      className="flex-1 py-2 px-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shadow-md transition"
                    >
                      ✓ {isKannada ? 'ಸಲ್ಲಿಸಿ (Submit)' : 'Yes, Submit'}
                    </button>
                    <button
                      onClick={() => setShowConfirmModal(false)}
                      className="flex-1 py-2 px-3 rounded-xl bg-slate-700 hover:bg-slate-600 text-slate-200 font-semibold text-xs transition"
                    >
                      ✕ {isKannada ? 'ರದ್ದುಮಾಡಿ' : 'Cancel'}
                    </button>
                  </div>
                </div>
              )}

              <button
                onClick={startSimulation}
                className="text-xs text-slate-400 hover:text-white flex items-center gap-1 mt-2 transition"
              >
                <RotateCcw className="w-3 h-3" /> Restart Simulator
              </button>
            </div>

            {/* Right Col: Live Updating Target Form */}
            <div className="lg:col-span-7 bg-white text-slate-900 rounded-2xl p-6 shadow-md">
              <div className="flex items-center justify-between border-b pb-3 mb-4">
                <div>
                  <h4 className="font-bold text-base text-slate-900">
                    {isKannada ? 'ಆದಾಯ ಪ್ರಮಾಣಪತ್ರ ಅರ್ಜಿ' : 'Income Certificate Application'}
                  </h4>
                  <p className="text-[11px] text-slate-500">Citizen Services Portal • Form No. 4A</p>
                </div>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                  {isSubmitted ? 'Submitted' : `Step ${stepIndex + 1} of 4`}
                </span>
              </div>

              {/* Form Fields Simulation */}
              <div className="space-y-3.5 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    1. {isKannada ? 'ಅರ್ಜಿದಾರರ ಪೂರ್ಣ ಹೆಸರು' : 'Applicant Full Name'} *
                  </label>
                  <input
                    type="text"
                    value={formData.fullName}
                    readOnly
                    placeholder="e.g. Rahul Kumar"
                    className={`w-full px-3 py-2 rounded-lg border transition ${
                      stepIndex === 0 && !formData.fullName
                        ? 'border-amber-500 ring-2 ring-amber-400/40 bg-amber-50/50'
                        : 'border-slate-300 bg-slate-50'
                    }`}
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      2. {isKannada ? 'ಜನ್ಮ ದಿನಾಂಕ' : 'Date of Birth'} *
                    </label>
                    <input
                      type="text"
                      value={formData.dob}
                      readOnly
                      placeholder="YYYY-MM-DD"
                      className={`w-full px-3 py-2 rounded-lg border transition ${
                        stepIndex === 1 && !formData.dob
                          ? 'border-amber-500 ring-2 ring-amber-400/40 bg-amber-50/50'
                          : 'border-slate-300 bg-slate-50'
                      }`}
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      3. {isKannada ? 'ಜಿಲ್ಲೆ' : 'District'} *
                    </label>
                    <input
                      type="text"
                      value={formData.district}
                      readOnly
                      placeholder="Select District"
                      className={`w-full px-3 py-2 rounded-lg border transition ${
                        stepIndex === 2 && !formData.district
                          ? 'border-amber-500 ring-2 ring-amber-400/40 bg-amber-50/50'
                          : 'border-slate-300 bg-slate-50'
                      }`}
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    4. {isKannada ? 'ಮೊಬೈಲ್ ಸಂಖ್ಯೆ' : 'Mobile Number'} *
                  </label>
                  <input
                    type="text"
                    value={formData.phone}
                    readOnly
                    placeholder="10-digit number"
                    className={`w-full px-3 py-2 rounded-lg border transition ${
                      stepIndex === 3 && !formData.phone
                        ? 'border-amber-500 ring-2 ring-amber-400/40 bg-amber-50/50'
                        : 'border-slate-300 bg-slate-50'
                    }`}
                  />
                </div>

                {/* Submit button indicator */}
                <div className="pt-2">
                  <div
                    className={`w-full py-2.5 rounded-lg text-center font-bold transition flex items-center justify-center gap-2 ${
                      isSubmitted
                        ? 'bg-emerald-600 text-white'
                        : showConfirmModal
                        ? 'bg-amber-500 text-black animate-pulse'
                        : 'bg-slate-200 text-slate-500'
                    }`}
                  >
                    {isSubmitted ? (
                      <>
                        <Check className="w-4 h-4" /> Application Submitted
                      </>
                    ) : showConfirmModal ? (
                      <>
                        <AlertTriangle className="w-4 h-4" /> Awaiting Confirmation
                      </>
                    ) : (
                      'Submit Application'
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
