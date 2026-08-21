import React from 'react';
import { Link } from 'react-router-dom';
import { Shield, Sparkles, Heart, Accessibility, ArrowUpRight } from 'lucide-react';
import { useAccessibility } from '../context/AccessibilityContext';

export const Footer: React.FC = () => {
  const { preferences } = useAccessibility();
  const isKannada = preferences.preferredSpeechLang === 'kn-IN';

  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 lg:gap-12">
          {/* Col 1: Brand & Commitment */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-600 flex items-center justify-center text-white font-extrabold text-lg">
                R
              </div>
              <span className="text-xl font-bold tracking-tight text-white">RELAY</span>
            </div>
            <p className="text-sm text-slate-400 max-w-md leading-relaxed">
              {isKannada
                ? 'ಭಾರತೀಯ ಡಿಜಿಟಲ್ ಸೇವೆಗಳನ್ನು ಸುಲಭವಾಗಿ ಬಳಸಲು ಎಐ-ಚಾಲಿತ ಪ್ರವೇಶಸಾಧ್ಯತಾ ವೇದಿಕೆ. ತಂತ್ರಜ್ಞಾನ ನಿಮ್ಮೊಂದಿಗೆ ಅರ್ಧದಾರಿಯವರೆಗೆ ಭೇಟಿಯಾಗುತ್ತದೆ.'
                : 'AI-powered accessibility layer making Indian government and digital portals intuitive, voice-navigable, and accessible for everyone.'}
            </p>
            <div className="flex items-center gap-4 text-xs text-slate-400 pt-2">
              <span className="flex items-center gap-1.5 text-emerald-400">
                <Shield className="w-4 h-4" /> Zero Security Bypass
              </span>
              <span className="flex items-center gap-1.5 text-emerald-400">
                <Accessibility className="w-4 h-4" /> WCAG 2.1 AAA Ready
              </span>
            </div>
          </div>

          {/* Col 2: Quick Links */}
          <div>
            <h4 className="text-xs font-semibold text-white uppercase tracking-wider mb-4">
              {isKannada ? 'ತ್ವರಿತ ಲಿಂಕ್‌ಗಳು' : 'Quick Navigation'}
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/#how-it-works" className="hover:text-white transition">
                  {isKannada ? 'ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ' : 'How It Works'}
                </Link>
              </li>
              <li>
                <Link to="/demo" className="hover:text-white transition flex items-center gap-1">
                  {isKannada ? 'ನಾಗರಿಕ ಪೋರ್ಟಲ್ ಡೆಮೊ' : 'Citizen Portal Demo'} <ArrowUpRight className="w-3 h-3 text-emerald-400" />
                </Link>
              </li>
              <li>
                <Link to="/accessibility" className="hover:text-white transition">
                  {isKannada ? 'ಪ್ರವೇಶಸಾಧ್ಯತೆ ಸೆಟ್ಟಿಂಗ್ಸ್' : 'Accessibility Hub'}
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="hover:text-white transition">
                  {isKannada ? 'ಗೌಪ್ಯತೆ ಮತ್ತು ಭದ್ರತೆ' : 'Privacy Center'}
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Languages & Open Tech */}
          <div>
            <h4 className="text-xs font-semibold text-white uppercase tracking-wider mb-4">
              {isKannada ? 'ಬೆಂಬಲಿತ ಭಾಷೆಗಳು' : 'Indian Languages'}
            </h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li className="flex items-center justify-between">
                <span>English (India)</span>
                <span className="text-[11px] bg-emerald-950 text-emerald-400 px-2 py-0.5 rounded border border-emerald-800">Live</span>
              </li>
              <li className="flex items-center justify-between">
                <span>ಕನ್ನಡ (Kannada)</span>
                <span className="text-[11px] bg-emerald-950 text-emerald-400 px-2 py-0.5 rounded border border-emerald-800">Live</span>
              </li>
              <li className="flex items-center justify-between text-slate-500">
                <span>हिन्दी (Hindi)</span>
                <span className="text-[10px] bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded">Architecture Ready</span>
              </li>
              <li className="flex items-center justify-between text-slate-500">
                <span>தமிழ் / తెలుగు</span>
                <span className="text-[10px] bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded">Roadmap</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-800 mt-12 pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>© {new Date().getFullYear()} Relay Accessibility Project. Built for Indian Digital Inclusion.</p>
          <div className="flex items-center gap-6">
            <Link to="/privacy" className="hover:text-slate-400">Privacy Policy</Link>
            <span>•</span>
            <Link to="/accessibility" className="hover:text-slate-400">Accessibility Statement</Link>
            <span>•</span>
            <a href="https://github.com" target="_blank" rel="noreferrer" className="hover:text-slate-400">Documentation</a>
          </div>
        </div>
      </div>
    </footer>
  );
};
