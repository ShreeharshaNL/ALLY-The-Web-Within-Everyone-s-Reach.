import React from 'react';
import { Eye, Headphones, Volume2, Sparkles, Keyboard, ShieldCheck } from 'lucide-react';
import { useAccessibility } from '../../context/AccessibilityContext';

interface FeatureItem {
  icon: any;
  titleEn: string;
  titleKn: string;
  descEn: string;
  descKn: string;
  badge: string;
}

export const AccessibilityShowcase: React.FC = () => {
  const { preferences, speak } = useAccessibility();
  const isKannada = preferences.preferredSpeechLang === 'kn-IN';

  const features: FeatureItem[] = [
    {
      icon: Headphones,
      titleEn: 'Screen-Reader Companion',
      titleKn: 'ಸ್ಕ್ರೀನ್-ರೀಡರ್ ಒಡನಾಡಿ',
      descEn: 'Announces page structure, active focus, headings hierarchy, and interactive buttons via clear Indian English and Kannada speech synthesis.',
      descKn: 'ಪುಟದ ರಚನೆ, ಸಕ್ರಿಯ ಫೋಕಸ್, ಶೀರ್ಷಿಕೆಗಳು ಮತ್ತು ಬಟನ್‌ಗಳನ್ನು ಸ್ಪಷ್ಟ ಕನ್ನಡ ಮತ್ತು ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿ ಓದುತ್ತದೆ.',
      badge: 'Blind Mode'
    },
    {
      icon: Eye,
      titleEn: 'High-Visibility Focus Rings',
      titleKn: 'ಹೆಚ್ಚಿನ ಗೋಚರತೆಯ ಫೋಕಸ್ ರಿಂಗ್',
      descEn: 'Draws an amber glowing boundary around the active input field as ALLY navigates, ensuring low-vision users never lose their place.',
      descKn: 'ಅಲೈ ನ್ಯಾವಿಗೇಟ್ ಮಾಡುವಾಗ ಸಕ್ರಿಯ ಇನ್‌ಪುಟ್ ಕ್ಷೇತ್ರದ ಸುತ್ತ ಹಳದಿ ಹೊಳೆಯುವ ಬಾರ್ಡರ್ ಅನ್ನು ತೋರಿಸುತ್ತದೆ.',
      badge: 'Low-Vision'
    },
    {
      icon: Sparkles,
      titleEn: 'Legal & Bureaucracy Simplifier',
      titleKn: 'ಸಂಕೀರ್ಣ ನಿಯಮಗಳ ಸರಳೀಕರಣ',
      descEn: 'Translates difficult legalese ("applicant shall furnish documentary evidence establishing domicile") into plain, friendly language in English or Kannada.',
      descKn: 'ಸಂಕೀರ್ಣ ಸರ್ಕಾರಿ ಆದೇಶಗಳು ಮತ್ತು ಷರತ್ತುಗಳನ್ನು ಸರಳ ತಿಳಿಗನ್ನಡ ಅಥವಾ ಸುಲಭ ಇಂಗ್ಲಿಷ್‌ಗೆ ಪರಿವರ್ತಿಸುತ್ತದೆ.',
      badge: 'Cognitive'
    },
    {
      icon: Keyboard,
      titleEn: 'Zero-Mouse Keyboard Control',
      titleKn: 'ಕೀಬೋರ್ಡ್ ಶಾರ್ಟ್‌ಕಟ್‌ಗಳು',
      descEn: 'Full operation using Alt+R and Alt+V keyboard triggers so blind users never need to aim or click microscopic popup buttons.',
      descKn: 'Alt+R ಮತ್ತು Alt+V ಮೂಲಕ ಸಂಪೂರ್ಣ ಧ್ವನಿ ನಿಯಂತ್ರಣ — ಮೌಸ್ ಬಳಸುವ ಅಗತ್ಯವಿಲ್ಲ.',
      badge: 'Motor Friendly'
    }
  ];

  return (
    <section className="py-20 bg-[#070d1e] text-white border-b border-slate-800" id="features">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-950 border border-emerald-800 text-emerald-400 text-xs font-bold font-mono">
            <Eye className="w-3.5 h-3.5" />
            <span>INCLUSIVE BY DESIGN</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
            {isKannada ? 'ದೃಷ್ಟಿಹೀನ ಮತ್ತು ಹಿರಿಯ ನಾಗರಿಕರಿಗೆ ವಿಶೇಷ ಸೌಲಭ್ಯಗಳು' : 'Purpose-Built for Blind, Low-Vision & Senior Citizens'}
          </h2>
          <p className="text-slate-400 text-sm sm:text-base leading-relaxed">
            {isKannada
              ? 'ಪ್ರತಿಯೊಬ್ಬರೂ ಡಿಜಿಟಲ್ ಭಾರತದ ಸೇವೆಗಳನ್ನು ಸಮಾನವಾಗಿ ಮತ್ತು ಸುಲಭವಾಗಿ ಬಳಸಲು ಅನುವು ಮಾಡಿಕೊಡುವ ಪ್ರಮುಖ ಪರಿಕರಗಳು.'
              : 'ALLY is an end-to-end accessibility assistant engineered from the ground up for full assistive compliance and digital dignity.'}
          </p>
        </div>

        {/* Feature Cards Grid & Authentic Senior Citizen Photo */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Cards (7 Cols) */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {features.map((feat, idx) => {
              const Icon = feat.icon;
              return (
                <div
                  key={idx}
                  className="bg-slate-900/90 rounded-2xl p-6 border border-slate-800 hover:border-emerald-500/40 shadow-sm hover:shadow-md transition flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-slate-950 text-emerald-300 border border-slate-800 uppercase tracking-wider">
                        {feat.badge}
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-white">
                      {isKannada ? feat.titleKn : feat.titleEn}
                    </h3>
                    <p className="text-slate-400 text-xs leading-relaxed">
                      {isKannada ? feat.descKn : feat.descEn}
                    </p>
                  </div>

                  <div className="pt-4 mt-4 border-t border-slate-800 flex items-center justify-between">
                    <button
                      onClick={() => speak(isKannada ? feat.descKn : feat.descEn)}
                      className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 flex items-center gap-1.5 focus:outline-none"
                    >
                      <Volume2 className="w-3.5 h-3.5" /> Listen
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right Column (Authentic Senior Citizen Photo) */}
          <div className="lg:col-span-5 rounded-3xl overflow-hidden border border-slate-800 shadow-2xl bg-slate-900 group">
            <img
              src="/assets/elder-inclusion.jpg"
              alt="Elderly Indian grandfather using voice assistant with granddaughter"
              className="w-full h-[380px] sm:h-[440px] object-cover object-center group-hover:scale-105 transition duration-700"
            />
          </div>
        </div>
      </div>
    </section>
  );
};
