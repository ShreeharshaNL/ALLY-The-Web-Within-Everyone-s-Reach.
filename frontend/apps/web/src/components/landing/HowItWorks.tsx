import React from 'react';
import { Search, BrainCircuit, Mic2, CheckCircle, ArrowRight } from 'lucide-react';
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
      descEn: 'ALLY extracts headings, forms, inputs, labels, required markers, and Google Forms fields without altering page logic.',
      descKn: 'ಅಲೈ ಪುಟದ ಶೀರ್ಷಿಕೆಗಳು, ನಮೂನೆಗಳು, ಕಡ್ಡಾಯ ಕ್ಷೇತ್ರಗಳು ಮತ್ತು ಸೂಚನೆಗಳನ್ನು ಸುರಕ್ಷಿತವಾಗಿ ಅರ್ಥಮಾಡಿಕೊಳ್ಳುತ್ತದೆ.'
    },
    {
      num: '02',
      icon: BrainCircuit,
      titleEn: 'Dynamic AI Planning',
      titleKn: 'ಉದ್ದೇಶ ಗ್ರಹಿಕೆ ಮತ್ತು ಯೋಜನೆ',
      descEn: 'Gemini 1.5 Flash reasons dynamically over the active DOM to generate safe step-by-step guidance in Kannada and English.',
      descKn: 'ಜೆಮಿನಿ ಎಐ ಸಕ್ರಿಯ ವೆಬ್ ಪುಟದ ಆಧಾರದ ಮೇಲೆ ನೈಸರ್ಗಿಕ ಧ್ವನಿ ಸಂಭಾಷಣಾ ಯೋಜನೆಯನ್ನು ಸಿದ್ಧಪಡಿಸುತ್ತದೆ.'
    },
    {
      num: '03',
      icon: Mic2,
      titleEn: 'Conversational Voice Guidance',
      titleKn: 'ಧ್ವನಿ ಮಾರ್ಗದರ್ಶನ ಮತ್ತು ಭರ್ತಿ',
      descEn: 'ALLY speaks questions clearly in English or Kannada, accepts spoken answers, and safely fills form fields.',
      descKn: 'ಅಲೈ ಪ್ರಶ್ನೆಗಳನ್ನು ಸ್ಪಷ್ಟವಾಗಿ ಓದುತ್ತದೆ, ನಿಮ್ಮ ಧ್ವನಿ ಉತ್ತರವನ್ನು ಸ್ವೀಕರಿಸಿ ನಮೂನೆ ಕ್ಷೇತ್ರಗಳನ್ನು ಭರ್ತಿ ಮಾಡುತ್ತದೆ.'
    },
    {
      num: '04',
      icon: CheckCircle,
      titleEn: 'Explicit User Confirmation',
      titleKn: 'ಸ್ಪಷ್ಟ ಬಳಕೆದಾರ ದೃಢೀಕರಣ',
      descEn: 'Strictly zero unconfirmed submissions. ALLY summarizes all completed inputs and triggers submit only on explicit approval.',
      descKn: 'ಯಾವುದೇ ರಹಸ್ಯ ಸಲ್ಲಿಕೆ ಇಲ್ಲ. ಎಲ್ಲಾ ವಿವರಗಳ ಸಾರಾಂಶವನ್ನು ಕೇಳಿದ ನಂತರ, ನಿಮ್ಮ ಒಪ್ಪಿಗೆಯೊಂದಿಗೆ ಮಾತ್ರ ಫಾರ್ಮ್ ಸಲ್ಲಿಸಲಾಗುತ್ತದೆ.'
    }
  ];

  return (
    <section className="py-20 bg-[#030712] text-white border-y border-slate-800" id="how-it-works">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-950 border border-emerald-800 text-emerald-400 text-xs font-mono font-bold">
            <span>THE ALLY WORKFLOW</span>
          </div>
          <h3 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
            {isKannada ? 'ಅಲೈ (ALLY) ಹೇಗೆ ಕಾರ್ಯನಿರ್ವಹಿಸುತ್ತದೆ?' : 'How ALLY Works'}
          </h3>
          <p className="text-slate-400 text-sm sm:text-base leading-relaxed">
            {isKannada
              ? 'ಸರಳ, ಪಾರದರ್ಶಕ ಮತ್ತು ಸಂಪೂರ್ಣ ಸುರಕ್ಷಿತ 4-ಹಂತಗಳ ವಾಸ್ತುಶಿಲ್ಪ.'
              : 'A transparent, privacy-first 4-stage architecture designed for complete accessibility and civic dignity.'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map((step, idx) => {
            const Icon = step.icon;
            return (
              <div
                key={idx}
                className="relative bg-slate-900/80 rounded-3xl p-7 border border-slate-800 hover:border-emerald-500/50 shadow-xl transition group flex flex-col justify-between"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-2xl font-black text-emerald-400 font-mono">{step.num}</span>
                    <div className="w-11 h-11 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center group-hover:scale-110 transition">
                      <Icon className="w-5 h-5" />
                    </div>
                  </div>

                  <h4 className="text-base font-bold text-white">
                    {isKannada ? step.titleKn : step.titleEn}
                  </h4>
                  <p className="text-slate-400 text-xs leading-relaxed">
                    {isKannada ? step.descKn : step.descEn}
                  </p>
                </div>

                <div className="pt-6 mt-4 border-t border-slate-800 flex items-center text-xs font-mono font-bold text-emerald-400">
                  <span>Step {idx + 1}</span>
                  <ArrowRight className="w-3.5 h-3.5 ml-1.5 group-hover:translate-x-1 transition" />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
