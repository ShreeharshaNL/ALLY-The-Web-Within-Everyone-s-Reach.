import React from 'react';
import { Link } from 'react-router-dom';
import { Shield, ArrowUpRight } from 'lucide-react';
import { useAccessibility } from '../context/AccessibilityContext';
import { BrandLogo } from './BrandLogo';

export const Footer: React.FC = () => {
  const { preferences } = useAccessibility();
  const isKannada = preferences.preferredSpeechLang === 'kn-IN';
  const isLight = preferences.theme === 'light';

  return (
    <footer
      className={`border-t font-sans transition-colors ${
        isLight
          ? 'bg-slate-100 text-slate-600 border-slate-200'
          : 'bg-[#020617] text-slate-400 border-slate-800/80'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 lg:gap-12">
          {/* Col 1: Brand & Tagline */}
          <div className="md:col-span-2 space-y-4">
            <Link to="/" className="inline-block">
              <BrandLogo size={36} />
            </Link>
            <p className={`text-xs sm:text-sm max-w-md leading-relaxed font-medium ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
              {isKannada
                ? 'ಭಾರತೀಯ ಡಿಜಿಟಲ್ ಸೇವೆಗಳನ್ನು ಸುಲಭವಾಗಿ ಬಳಸಲು ಎಐ-ಚಾಲಿತ ಪ್ರವೇಶಸಾಧ್ಯತಾ ವೇದಿಕೆ. ಎಲ್ಲರ ಕೈಗೆಟುಕುವ ಅಂತರ್ಜಾಲ.'
                : "The Web, Within Everyone's Reach. AI accessibility platform enabling conversational voice navigation and form filling on any web portal."}
            </p>
            <div className="flex items-center gap-4 text-xs font-mono pt-2">
              <span className="flex items-center gap-1.5 text-emerald-500 font-bold">
                <Shield className="w-3.5 h-3.5" /> Zero Security Bypass
              </span>
            </div>
          </div>

          {/* Col 2: Navigation */}
          <div>
            <h4 className={`text-xs font-bold uppercase tracking-wider mb-4 ${isLight ? 'text-slate-900' : 'text-white'}`}>
              {isKannada ? 'ತ್ವರಿತ ಲಿಂಕ್‌ಗಳು' : 'Platform Navigation'}
            </h4>
            <ul className="space-y-2 text-xs font-semibold">
              <li>
                <a href="#install" className="hover:text-emerald-500 transition flex items-center gap-1">
                  {isKannada ? 'ವಿಸ್ತರಣೆ ಡೌನ್‌ಲೋಡ್' : 'Download Extension'} <ArrowUpRight className="w-3 h-3 text-emerald-500" />
                </a>
              </li>
              <li>
                <a
                  href="https://github.com/ShreeharshaNL/ally-extension"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-emerald-500 transition flex items-center gap-1"
                >
                  GitHub Repository <ArrowUpRight className="w-3 h-3 text-emerald-500" />
                </a>
              </li>
              <li>
                <Link to="/accessibility" className="hover:text-emerald-500 transition">
                  {isKannada ? 'ಪ್ರವೇಶಸಾಧ್ಯತೆ ಸೆಟ್ಟಿಂಗ್ಸ್' : 'Accessibility Settings'}
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="hover:text-emerald-500 transition">
                  {isKannada ? 'ಗೌಪ್ಯತೆ ಮತ್ತು ಭದ್ರತೆ' : 'Privacy Center'}
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Languages */}
          <div>
            <h4 className={`text-xs font-bold uppercase tracking-wider mb-4 ${isLight ? 'text-slate-900' : 'text-white'}`}>
              {isKannada ? 'ಬೆಂಬಲಿತ ಭಾಷೆಗಳು' : 'Language Engines'}
            </h4>
            <ul className="space-y-2 text-xs font-mono">
              <li className="flex items-center justify-between">
                <span>English (India)</span>
                <span className="text-[10px] bg-emerald-500/10 text-emerald-500 px-2 py-0.5 rounded border border-emerald-500/30">
                  Dynamic AI
                </span>
              </li>
              <li className="flex items-center justify-between">
                <span>ಕನ್ನಡ (Kannada)</span>
                <span className="text-[10px] bg-emerald-500/10 text-emerald-500 px-2 py-0.5 rounded border border-emerald-500/30">
                  Dynamic AI
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className={`border-t mt-12 pt-8 flex flex-col sm:flex-row items-center justify-between text-xs gap-4 ${isLight ? 'border-slate-300 text-slate-500' : 'border-slate-800 text-slate-500'}`}>
          <p>© {new Date().getFullYear()} ALLY Accessibility Platform. Built for Indian Digital Inclusion.</p>
          <div className="flex items-center gap-6">
            <Link to="/privacy" className="hover:text-emerald-500 transition">Privacy Policy</Link>
            <span>•</span>
            <Link to="/accessibility" className="hover:text-emerald-500 transition">Accessibility Statement</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
