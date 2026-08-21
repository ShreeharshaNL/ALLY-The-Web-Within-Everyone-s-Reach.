import React from 'react';
import { Eye, Headphones, Volume2, Sparkles, Sliders, Type, Keyboard, HelpCircle } from 'lucide-react';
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
  const { preferences, toggleHighContrast, toggleLargeText, speak } = useAccessibility();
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
      descEn: 'Draws an amber glowing boundary around the active input field as Relay navigates, ensuring low-vision users never lose their place.',
      descKn: 'ರಿಲೇ ನ್ಯಾವಿಗೇಟ್ ಮಾಡುವಾಗ ಸಕ್ರಿಯ ಇನ್‌ಪುಟ್ ಕ್ಷೇತ್ರದ ಸುತ್ತ ಹಳದಿ ಹೊಳೆಯುವ ಬಾರ್ಡರ್ ಅನ್ನು ತೋರಿಸುತ್ತದೆ.',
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
    <section className="py-20 bg-slate-50 border-b border-slate-200" id="features">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-semibold">
            <Eye className="w-3.5 h-3.5" />
            <span>Inclusive by Design</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            {isKannada ? 'ದೃಷ್ಟಿಹೀನ ಮತ್ತು ವಿಕಲಚೇತನ ನಾಗರಿಕರಿಗೆ ವಿಶೇಷ ಸೌಲಭ್ಯಗಳು' : 'Purpose-Built for Blind & Low-Vision Citizens'}
          </h2>
          <p className="text-slate-600 text-base">
            {isKannada
              ? 'ಪ್ರತಿಯೊಬ್ಬರೂ ಡಿಜಿಟಲ್ ಭಾರತದ ಸೇವೆಗಳನ್ನು ಸಮಾನವಾಗಿ ಬಳಸಲು ಅನುವು ಮಾಡಿಕೊಡುವ ಪ್ರಮುಖ ಪರಿಕರಗಳು.'
              : 'Relay is not just an autofill script. It is an end-to-end accessibility assistant engineered from the ground up for assistive compliance.'}
          </p>
        </div>

        {/* Feature Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {features.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <div
                key={idx}
                className="bg-white rounded-2xl p-8 border border-slate-200 shadow-sm hover:shadow-md transition flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center">
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 border border-slate-200 uppercase tracking-wider">
                      {feat.badge}
                    </span>
                  </div>

                  <h3 className="text-xl font-bold text-slate-900 mb-2">
                    {isKannada ? feat.titleKn : feat.titleEn}
                  </h3>
                  <p className="text-slate-600 text-sm leading-relaxed">
                    {isKannada ? feat.descKn : feat.descEn}
                  </p>
                </div>

                <div className="pt-6 mt-6 border-t border-slate-100 flex items-center justify-between">
                  <button
                    onClick={() => speak(isKannada ? feat.descKn : feat.descEn)}
                    className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 flex items-center gap-1.5 focus:outline-none focus:ring-2 focus:ring-emerald-500 rounded p-1"
                  >
                    <Volume2 className="w-4 h-4" /> Listen to audio explanation
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
