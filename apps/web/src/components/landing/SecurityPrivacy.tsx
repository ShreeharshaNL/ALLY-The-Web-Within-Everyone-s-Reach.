import React from 'react';
import { ShieldCheck, Lock, EyeOff, AlertOctagon, UserCheck } from 'lucide-react';
import { useAccessibility } from '../../context/AccessibilityContext';

interface SecurityRule {
  icon: any;
  titleEn: string;
  titleKn: string;
  descEn: string;
  descKn: string;
}

export const SecurityPrivacy: React.FC = () => {
  const { preferences } = useAccessibility();
  const isKannada = preferences.preferredSpeechLang === 'kn-IN';

  const rules: SecurityRule[] = [
    {
      icon: AlertOctagon,
      titleEn: 'Strict Anti-Bypass Guardrails',
      titleKn: 'ಭದ್ರತಾ ಉಲ್ಲಂಘನೆ ರಹಿತ ವ್ಯವಸ್ಥೆ',
      descEn: 'ALLY strictly never bypasses CAPTCHAs, OTPs, login challenges, paywalls, or payment authentication. If detected, ALLY automatically pauses and notifies you.',
      descKn: 'ಅಲೈ ಕ್ಯಾಪ್ಚಾ ಅಥವಾ ಒಟಿಪಿ ಭದ್ರತೆಯನ್ನು ಎಂದಿಗೂ ಬೈಪಾಸ್ ಮಾಡುವುದಿಲ್ಲ. ಅಂತಹ ಸವಾಲುಗಳು ಬಂದರೆ ಸ್ವಯಂಚಾಲಿತವಾಗಿ ನಿಲ್ಲಿಸಿ ನಿಮಗೆ ತಿಳಿಸುತ್ತದೆ.'
    },
    {
      icon: EyeOff,
      titleEn: 'Zero Wholesale PII to AI',
      titleKn: 'ಗೌಪ್ಯತೆ ರಕ್ಷಣೆ',
      descEn: 'Personal profile data (Aadhaar, phones, addresses) is never sent to the LLM. The AI only classifies field categories; values are injected locally.',
      descKn: 'ವೈಯಕ್ತಿಕ ಡೇಟಾವನ್ನು ನೇರವಾಗಿ ಎಐಗೆ ಕಳುಹಿಸಲಾಗುವುದಿಲ್ಲ. ಸ್ಥಳೀಯ ಬ್ರೌಸರ್‌ನಲ್ಲಿಯೇ ಪರಿಶೀಲಿಸಿ ಭರ್ತಿ ಮಾಡಲಾಗುತ್ತದೆ.'
    },
    {
      icon: Lock,
      titleEn: 'No Arbitrary Script Execution',
      titleKn: 'ಸುರಕ್ಷಿತ ಸ್ವಯಂಚಾಲನೆ',
      descEn: 'The AI generates strictly typed action plans. A trusted local automation driver validates each action to guarantee no malicious scripts run.',
      descKn: 'ಎಐ ಕೇವಲ ಮಾನ್ಯತೆ ಪಡೆದ ಕ್ರಮಗಳನ್ನು ನೀಡುತ್ತದೆ. ಯಾವುದೇ ಅಪಾಯಕಾರಿ ಜಾವಾಸ್ಕ್ರಿಪ್ಟ್ ಚಾಲನೆಯಾಗಲು ಅನುಮತಿಸುವುದಿಲ್ಲ.'
    },
    {
      icon: UserCheck,
      titleEn: 'Mandatory Submission Confirmation',
      titleKn: 'ಕಡ್ಡಾಯ ಬಳಕೆದಾರ ಒಪ್ಪಿಗೆ',
      descEn: 'ALLY will never silently submit a form. You receive a complete verbal and visual summary and must provide explicit verbal or button approval.',
      descKn: 'ನಿಮ್ಮ ಸ್ಪಷ್ಟ ಒಪ್ಪಿಗೆಯಿಲ್ಲದೆ ಅಲೈ ಯಾವುದೇ ಅರ್ಜಿಯನ್ನು ಸಲ್ಲಿಸುವುದಿಲ್ಲ. ಸಲ್ಲಿಕೆಯ ಮೊದಲು ದೃಢೀಕರಣ ಕಡ್ಡಾಯ.'
    }
  ];

  return (
    <section className="py-20 bg-[#050914] text-white border-b border-slate-800" id="security">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-950 border border-emerald-800 text-emerald-400 text-xs font-mono font-bold">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>PRIVACY & SECURITY ARCHITECTURE</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
            {isKannada ? 'ನಂಬಿಕಸ್ಥ ಮತ್ತು ಸುರಕ್ಷಿತ ಎಐ ತಂತ್ರಜ್ಞಾನ' : 'Zero-Bypass Security Principles'}
          </h2>
          <p className="text-slate-400 text-sm sm:text-base leading-relaxed">
            {isKannada
              ? 'ಬಳಕೆದಾರರ ಸುರಕ್ಷತೆ ಮತ್ತು ನೈತಿಕ ಮಾನದಂಡಗಳನ್ನು ಕಾಪಾಡುವ ಕಟ್ಟುನಿಟ್ಟಾದ ನಿಯಮಗಳು.'
              : 'ALLY is designed to assist, empower, and protect — respecting website integrity and user privacy at all times.'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {rules.map((r, idx) => {
            const Icon = r.icon;
            return (
              <div
                key={idx}
                className="bg-slate-900/80 rounded-3xl p-7 border border-slate-800 hover:border-emerald-500/40 transition flex gap-5"
              >
                <div className="w-12 h-12 rounded-2xl bg-slate-950 border border-slate-800 text-emerald-400 flex items-center justify-center shrink-0 shadow-sm">
                  <Icon className="w-6 h-6" />
                </div>
                <div className="space-y-1.5">
                  <h3 className="text-base font-bold text-white">
                    {isKannada ? r.titleKn : r.titleEn}
                  </h3>
                  <p className="text-slate-400 text-xs leading-relaxed">
                    {isKannada ? r.descKn : r.descEn}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
