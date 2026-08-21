import React from 'react';
import { Search, BrainCircuit, Mic2, CheckCircle, ShieldAlert, FileText, ArrowRight } from 'lucide-react';
import { useAccessibility } from '../../context/AccessibilityContext';

export const HowItWorks: React.FC = () => {
  const { preferences } = useAccessibility();
  const isKannada = preferences.preferredSpeechLang === 'kn-IN';

  const steps = [
    {
      num: '01',
      icon: Search,
      titleEn: 'Semantic Webpage Analysis',
      titleKn: 'ವೆಬ್‌ಪುಟದ ರಚನಾತ್ಮಕ ವಿಶ್ಲೇಷಣೆ',
      descEn: 'Relay extracts the accessible DOM structure: headings, forms, inputs, labels, required markers, and security barriers without modifying page logic.',
      descKn: 'ರಿಲೇ ಪುಟದ ಶೀರ್ಷಿಕೆಗಳು, ನಮೂನೆಗಳು, ಕಡ್ಡಾಯ ಕ್ಷೇತ್ರಗಳು ಮತ್ತು ಸೂಚನೆಗಳನ್ನು ಯಾವುದೇ ಭದ್ರತಾ ಉಲ್ಲಂಘನೆಯಿಲ್ಲದೆ ಅರ್ಥಮಾಡಿಕೊಳ್ಳುತ್ತದೆ.'
    },
    {
      num: '02',
      icon: BrainCircuit,
      titleEn: 'Goal Understanding & Planning',
      titleKn: 'ಉದ್ದೇಶ ಗ್ರಹಿಕೆ ಮತ್ತು ಯೋಜನೆ',
      descEn: 'State your goal naturally ("Help me apply for this certificate"). The AI creates a safe, step-by-step action plan mapping fields to your profile or voice prompts.',
      descKn: 'ನಿಮ್ಮ ಗುರಿಯನ್ನು ಸಹಜವಾಗಿ ಹೇಳಿ ("ಈ ಪ್ರಮಾಣಪತ್ರಕ್ಕೆ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ"). ಎಐ ಸುರಕ್ಷಿತ ಹಂತ-ಹಂತದ ಯೋಜನೆಯನ್ನು ಸಿದ್ಧಪಡಿಸುತ್ತದೆ.'
    },
    {
      num: '03',
      icon: Mic2,
      titleEn: 'Conversational Voice Guidance',
      titleKn: 'ಧ್ವನಿ ಮಾರ್ಗದರ್ಶನ ಮತ್ತು ಭರ್ತಿ',
      descEn: 'Relay speaks each question clearly in English or Kannada, listens to your spoken answer, and safely sets the values in React/Angular/Vue form state.',
      descKn: 'ರಿಲೇ ಪ್ರಶ್ನೆಗಳನ್ನು ಸ್ಪಷ್ಟವಾಗಿ ಓದುತ್ತದೆ, ನಿಮ್ಮ ಧ್ವನಿ ಉತ್ತರವನ್ನು ಸ್ವೀಕರಿಸಿ ನಮೂನೆ ಕ್ಷೇತ್ರಗಳನ್ನು ಸುರಕ್ಷಿತವಾಗಿ ಭರ್ತಿ ಮಾಡುತ್ತದೆ.'
    },
    {
      num: '04',
      icon: CheckCircle,
      titleEn: 'Explicit User Confirmation',
      titleKn: 'ಸ್ಪಷ್ಟ ಬಳಕೆದಾರ ದೃಢೀಕರಣ',
      descEn: 'No silent submission ever. Relay summarizes all completed information and only triggers submission upon your explicit verbal or button approval.',
      descKn: 'ಯಾವುದೇ ರಹಸ್ಯ ಸಲ್ಲಿಕೆ ಇಲ್ಲ. ಎಲ್ಲಾ ವಿವರಗಳ ಸಾರಾಂಶವನ್ನು ಕೇಳಿದ ನಂತರ, ನಿಮ್ಮ ಸ್ಪಷ್ಟ ಒಪ್ಪಿಗೆಯೊಂದಿಗೆ ಮಾತ್ರ ಫಾರ್ಮ್ ಸಲ್ಲಿಸಲಾಗುತ್ತದೆ.'
    }
  ];

  return (
    <section className="py-20 bg-white border-y border-slate-200/80" id="how-it-works">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
          <h2 className="text-xs font-bold text-emerald-700 uppercase tracking-widest">
            {isKannada ? 'ಕಾರ್ಯ ವಿಧಾನ' : 'The Relay Workflow'}
          </h2>
          <h3 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            {isKannada ? 'ರಿಲೇ ಹೇಗೆ ಕಾರ್ಯನಿರ್ವಹಿಸುತ್ತದೆ?' : 'How Relay Works'}
          </h3>
          <p className="text-slate-600 text-base">
            {isKannada
              ? 'ಸರಳ, ಪಾರದರ್ಶಕ ಮತ್ತು ಸುರಕ್ಷಿತ 4-ಹಂತಗಳ ಪ್ರಕ್ರಿಯೆ.'
              : 'A transparent, privacy-first 4-stage architecture designed for complete accessibility.'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((step, idx) => {
            const Icon = step.icon;
            return (
              <div
                key={idx}
                className="relative bg-slate-50 rounded-2xl p-7 border border-slate-200 hover:border-emerald-500/50 hover:shadow-lg transition group flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <span className="text-2xl font-black text-emerald-700/80 font-mono">{step.num}</span>
                    <div className="w-12 h-12 rounded-xl bg-emerald-100/80 text-emerald-700 flex items-center justify-center group-hover:scale-110 transition">
                      <Icon className="w-6 h-6" />
                    </div>
                  </div>

                  <h4 className="text-lg font-bold text-slate-900 mb-2">
                    {isKannada ? step.titleKn : step.titleEn}
                  </h4>
                  <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                    {isKannada ? step.descKn : step.descEn}
                  </p>
                </div>

                <div className="pt-6 mt-4 border-t border-slate-200/60 flex items-center text-xs font-semibold text-emerald-700">
                  <span>Step {idx + 1}</span>
                  <ArrowRight className="w-3.5 h-3.5 ml-1 group-hover:translate-x-1 transition" />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
