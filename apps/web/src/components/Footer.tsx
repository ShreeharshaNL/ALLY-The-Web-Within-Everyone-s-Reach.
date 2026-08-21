import React from 'react';
import { Link } from 'react-router-dom';
import { Shield, ArrowUpRight } from 'lucide-react';
import { useAccessibility } from '../context/AccessibilityContext';

export const Footer: React.FC = () => {
  const { preferences } = useAccessibility();
  const isKannada = preferences.preferredSpeechLang === 'kn-IN';

  return (
    <footer className="bg-[#020617] text-slate-400 border-t border-slate-800/80 font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 lg:gap-12">
          {/* Col 1: Brand & Tagline */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center text-black font-black text-lg shadow-md shadow-emerald-500/20">
                A
              </div>
              <span className="text-xl font-bold tracking-tight text-white">ALLY</span>
            </div>
            <p className="text-xs sm:text-sm text-slate-400 max-w-md leading-relaxed font-medium">
              {isKannada
                ? 'ಭಾರತೀಯ ಡಿಜಿಟಲ್ ಸೇವೆಗಳನ್ನು ಸುಲಭವಾಗಿ ಬಳಸಲು ಎಐ-ಚಾಲಿತ ಪ್ರವೇಶಸಾಧ್ಯತಾ ವೇದಿಕೆ. ಎಲ್ಲರ ಕೈಗೆಟುಕುವ ಅಂತರ್ಜಾಲ.'
                : "The Web, Within Everyone's Reach. AI accessibility platform enabling conversational voice navigation and form filling on any web portal."}
            </p>
            <div className="flex items-center gap-4 text-xs text-slate-400 pt-2 font-mono">
              <span className="flex items-center gap-1.5 text-emerald-400">
                <Shield className="w-3.5 h-3.5" /> Zero Security Bypass
              </span>
            </div>
          </div>

          {/* Col 2: Navigation */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4">
              {isKannada ? 'ತ್ವರಿತ ಲಿಂಕ್‌ಗಳು' : 'Platform Navigation'}
            </h4>
            <ul className="space-y-2 text-xs font-semibold">
              <li>
                <Link to="/demo" className="hover:text-emerald-400 transition flex items-center gap-1">
                  {isKannada ? 'ನಾಗರಿಕ ಪೋರ್ಟಲ್ ಡೆಮೊ' : 'Live Demo Portal'} <ArrowUpRight className="w-3 h-3 text-emerald-400" />
                </Link>
              </li>
              <li>
                <Link to="/accessibility" className="hover:text-emerald-400 transition">
                  {isKannada ? 'ಪ್ರವೇಶಸಾಧ್ಯತೆ ಸೆಟ್ಟಿಂಗ್ಸ್' : 'Accessibility Settings'}
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="hover:text-emerald-400 transition">
                  {isKannada ? 'ಗೌಪ್ಯತೆ ಮತ್ತು ಭದ್ರತೆ' : 'Privacy Center'}
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Languages */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4">
              {isKannada ? 'ಬೆಂಬಲಿತ ಭಾಷೆಗಳು' : 'Language Engines'}
            </h4>
            <ul className="space-y-2 text-xs font-mono text-slate-400">
              <li className="flex items-center justify-between">
                <span>English (India)</span>
                <span className="text-[10px] bg-emerald-950 text-emerald-400 px-2 py-0.5 rounded border border-emerald-800">Dynamic AI</span>
              </li>
              <li className="flex items-center justify-between">
                <span>ಕನ್ನಡ (Kannada)</span>
                <span className="text-[10px] bg-emerald-950 text-emerald-400 px-2 py-0.5 rounded border border-emerald-800">Dynamic AI</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-800 mt-12 pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>© {new Date().getFullYear()} ALLY Accessibility Platform. Built for Indian Digital Inclusion.</p>
          <div className="flex items-center gap-6">
            <Link to="/privacy" className="hover:text-slate-400">Privacy Policy</Link>
            <span>•</span>
            <Link to="/accessibility" className="hover:text-slate-400">Accessibility Statement</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
