import React from 'react';
import { Link } from 'react-router-dom';
import { FileText, Award, HeartPulse, Building2, ArrowRight, Chrome } from 'lucide-react';
import { useAccessibility } from '../../context/AccessibilityContext';

interface UseCaseItem {
  icon: any;
  titleEn: string;
  titleKn: string;
  descEn: string;
  descKn: string;
  tag: string;
}

export const UseCases: React.FC = () => {
  const { preferences } = useAccessibility();
  const isKannada = preferences.preferredSpeechLang === 'kn-IN';

  const cases: UseCaseItem[] = [
    {
      icon: Chrome,
      titleEn: 'Google Forms & Quizzes',
      titleKn: 'ಗೂಗಲ್ ಫಾರ್ಮ್‌ಗಳು ಮತ್ತು ಸಮೀಕ್ಷೆಗಳು',
      descEn: 'Full support for Google Forms Material Design: text questions, multi-line answers, radio buttons, and checkboxes filled with natural voice.',
      descKn: 'ಗೂಗಲ್ ಫಾರ್ಮ್‌ಗಳನ್ನು ಧ್ವನಿಯ ಮೂಲಕ ಸುಲಭವಾಗಿ ಭರ್ತಿ ಮಾಡಲು ಸಂಪೂರ್ಣ ಬೆಂಬಲ.',
      tag: 'Universal Web'
    },
    {
      icon: Award,
      titleEn: 'Income & Caste Certificates',
      titleKn: 'ಆದಾಯ ಮತ್ತು ಜಾತಿ ಪ್ರಮಾಣಪತ್ರಗಳು',
      descEn: 'ALLY simplifies revenue department forms, asks for family income conversationally, and identifies required tahasildar declarations.',
      descKn: 'ಕಂದಾಯ ಇಲಾಖೆಯ ಆದಾಯ ಮತ್ತು ಜಾತಿ ಪ್ರಮಾಣಪತ್ರ ಅರ್ಜಿಗಳನ್ನು ಧ್ವನಿಯ ಮೂಲಕ ಸುಲಭವಾಗಿ ಭರ್ತಿ ಮಾಡುತ್ತದೆ.',
      tag: 'Revenue Services'
    },
    {
      icon: Building2,
      titleEn: 'Domicile / Residence Proof',
      titleKn: 'ವಾಸಸ್ಥಳ / ಡೊಮಿಸೈಲ್ ಪ್ರಮಾಣಪತ್ರ',
      descEn: 'Helps students and job applicants navigate complex address history, pin codes, and residency verification criteria without confusion.',
      descKn: 'ವಿದ್ಯಾರ್ಥಿಗಳು ಮತ್ತು ಉದ್ಯೋಗಾಕಾಂಕ್ಷಿಗಳಿಗೆ ವಾಸಸ್ಥಳ ಪ್ರಮಾಣಪತ್ರ ನಮೂನೆಗಳನ್ನು ಮಾರ್ಗದರ್ಶನ ಮಾಡುತ್ತದೆ.',
      tag: 'Citizen Services'
    },
    {
      icon: FileText,
      titleEn: 'Scholarship & Pension Portals',
      titleKn: 'ವಿದ್ಯಾರ್ಥಿವೇತನ ಮತ್ತು ಪಿಂಚಣಿ ಅರ್ಜಿಗಳು',
      descEn: 'Guides senior citizens and students step by step through multi-page application wizards with audio confirmation on each step.',
      descKn: 'ಹಿರಿಯ ನಾಗರಿಕರ ಪಿಂಚಣಿ ಮತ್ತು ವಿದ್ಯಾರ್ಥಿವೇತನ ಅರ್ಜಿಗಳಿಗೆ ಹಂತ-ಹಂತದ ಆಡಿಯೋ ಮಾರ್ಗದರ್ಶನ.',
      tag: 'Social Security'
    }
  ];

  return (
    <section className="py-20 bg-[#030712] text-white border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-2xl space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-950 border border-emerald-800 text-emerald-400 text-xs font-mono font-bold">
              <span>REAL-WORLD APPLICATION</span>
            </div>
            <h3 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
              {isKannada ? 'ಪ್ರಮುಖ ಭಾರತೀಯ ಡಿಜಿಟಲ್ ಸೇವೆಗಳು ಮತ್ತು ಗೂಗಲ್ ಫಾರ್ಮ್‌ಗಳು' : 'Universal Portals & Google Forms'}
            </h3>
          </div>
          <a
            href="#install"
            className="text-xs font-bold text-emerald-400 hover:text-emerald-300 flex items-center gap-1.5 transition font-mono"
          >
            <span>{isKannada ? 'Chrome ವಿಸ್ತರಣೆ ಪಡೆಯಿರಿ' : 'Download Chrome Extension'}</span> <ArrowRight className="w-4 h-4" />
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {cases.map((c, idx) => {
            const Icon = c.icon;
            return (
              <div
                key={idx}
                className="bg-slate-900/80 rounded-3xl p-6 border border-slate-800 hover:border-emerald-500/40 transition flex flex-col justify-between"
              >
                <div>
                  <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center mb-4 shadow-sm">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-mono font-bold text-emerald-300 bg-emerald-950 px-2 py-0.5 rounded-full border border-emerald-800">
                    {c.tag}
                  </span>
                  <h4 className="text-base font-bold text-white mt-3 mb-2">
                    {isKannada ? c.titleKn : c.titleEn}
                  </h4>
                  <p className="text-slate-400 text-xs leading-relaxed">
                    {isKannada ? c.descKn : c.descEn}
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
