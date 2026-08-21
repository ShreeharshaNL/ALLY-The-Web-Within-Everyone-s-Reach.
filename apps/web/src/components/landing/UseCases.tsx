import React from 'react';
import { Link } from 'react-router-dom';
import { FileText, Award, HeartPulse, Building2, ArrowRight } from 'lucide-react';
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
      icon: Award,
      titleEn: 'Income & Caste Certificates',
      titleKn: 'ಆದಾಯ ಮತ್ತು ಜಾತಿ ಪ್ರಮಾಣಪತ್ರಗಳು',
      descEn: 'Relay simplifies revenue department forms, asks for family income brackets conversationally, and identifies required tahasildar declarations.',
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
      icon: HeartPulse,
      titleEn: 'Government Health Schemes',
      titleKn: 'ಸರ್ಕಾರಿ ಆರೋಗ್ಯ ಯೋಜನೆಗಳು',
      descEn: 'Enables rural citizens to register family dependents, select district hospitals, and understand eligibility conditions in simple Kannada or English.',
      descKn: 'ಆರೋಗ್ಯ ಕರ್ನಾಟಕ ಮತ್ತು ಆಯುಷ್ಮಾನ್ ಭಾರತ್ ಯೋಜನೆಗಳಿಗೆ ಕುಟುಂಬ ಸದಸ್ಯರನ್ನು ಸುಲಭವಾಗಿ ನೋಂದಾಯಿಸಿ.',
      tag: 'Public Welfare'
    },
    {
      icon: FileText,
      titleEn: 'Scholarship & Pension Portals',
      titleKn: 'ವಿದ್ಯಾರ್ಥಿವೇತನ ಮತ್ತು ಪಿಂಚಣಿ ಅರ್ಜಿಗಳು',
      descEn: 'Guides senior citizens and students step by step through multi-page application wizards with audio confirmation on each step.',
      descKn: 'ಹಿರಿಯ ನಾಗರಿಕರ ಪಿಂಚಣಿ ಮತ್ತು ವಿದ್ಯಾರ್ಥಿವೇತನ ಅರ್ಜಿಗಳಿಗೆ ಹಂತ-ಹಂತದ ಆಡಿಯೋ ಮಾರ್ಗದರ್ಶನ.',
      tag: 'Education & Social Security'
    }
  ];

  return (
    <section className="py-20 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
          <div className="max-w-2xl space-y-2">
            <h2 className="text-xs font-bold text-emerald-700 uppercase tracking-widest">
              {isKannada ? 'ಬೆಂಬಲಿತ ಸೇವೆಗಳು' : 'Empowering Everyday Interactions'}
            </h2>
            <h3 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              {isKannada ? 'ಪ್ರಮುಖ ಭಾರತೀಯ ಡಿಜಿಟಲ್ ಸೇವೆಗಳು' : 'Supported Indian Digital Portals'}
            </h3>
          </div>
          <Link
            to="/demo"
            className="mt-4 md:mt-0 text-sm font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1.5"
          >
            {isKannada ? 'ಡೆಮೊ ಪೋರ್ಟಲ್ ತೆರೆಯಿರಿ' : 'Launch Citizen Demo Portal'} <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {cases.map((c, idx) => {
            const Icon = c.icon;
            return (
              <div
                key={idx}
                className="bg-slate-50 rounded-2xl p-6 border border-slate-200 hover:border-emerald-500/50 hover:bg-emerald-50/20 transition flex flex-col justify-between"
              >
                <div>
                  <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 text-emerald-700 flex items-center justify-center mb-4 shadow-sm">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-100/70 px-2 py-0.5 rounded-full">
                    {c.tag}
                  </span>
                  <h4 className="text-base font-bold text-slate-900 mt-2.5 mb-2">
                    {isKannada ? c.titleKn : c.titleEn}
                  </h4>
                  <p className="text-slate-600 text-xs leading-relaxed">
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
