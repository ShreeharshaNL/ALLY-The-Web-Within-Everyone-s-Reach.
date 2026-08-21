import React from 'react';
import { Hero } from '../components/landing/Hero';
import { ExtensionInstallGuide } from '../components/landing/ExtensionInstallGuide';
import { Mic, Globe, Shield, ArrowRight, Chrome } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAccessibility } from '../context/AccessibilityContext';

export const LandingPage: React.FC = () => {
  const { preferences } = useAccessibility();
  const isKannada = preferences.preferredSpeechLang === 'kn-IN';

  return (
    <div className="bg-[#030712] text-white font-sans selection:bg-emerald-500 selection:text-black">
      {/* 1. Minimalist Hero Section with Dark Mesh Texture & Interactive Voice Console */}
      <Hero />

      {/* 2. Streamlined 3-Pillar Minimalist Bento Grid */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-slate-800/80">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1: Conversational Voice */}
          <div className="bg-[#0b1329]/80 rounded-3xl p-7 border border-slate-800 hover:border-emerald-500/40 transition space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <Mic className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white">
              {isKannada ? 'ನೈಸರ್ಗಿಕ ಧ್ವನಿ ಸಂಭಾಷಣೆ' : 'Conversational Voice'}
            </h3>
            <p className="text-slate-400 text-xs sm:text-sm leading-relaxed">
              {isKannada
                ? 'ಕನ್ನಡ ಮತ್ತು ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿ ಮಾತನಾಡಿ ಫಾರ್ಮ್ ಭರ್ತಿ ಮಾಡಿ. ತಪ್ಪುಗಳನ್ನು ಸರಾಗವಾಗಿ ಸರಿಪಡಿಸಿ.'
                : 'Fill out forms conversationally in English and Kannada with instant mistake recovery.'}
            </p>
          </div>

          {/* Card 2: Universal Google Forms */}
          <div className="bg-[#0b1329]/80 rounded-3xl p-7 border border-slate-800 hover:border-emerald-500/40 transition space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-teal-500/10 border border-teal-500/20 text-teal-400 flex items-center justify-center">
              <Globe className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white">
              {isKannada ? 'ಗೂಗಲ್ ಫಾರ್ಮ್‌ಗಳು ಮತ್ತು ಪೋರ್ಟಲ್‌ಗಳು' : 'Universal Compatibility'}
            </h3>
            <p className="text-slate-400 text-xs sm:text-sm leading-relaxed">
              {isKannada
                ? 'ಗೂಗಲ್ ಫಾರ್ಮ್‌ಗಳು ಮತ್ತು ಸಾರ್ವಜನಿಕ ವೆಬ್‌ಸೈಟ್‌ಗಳಲ್ಲಿ ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಕಾರ್ಯನಿರ್ವಹಿಸುತ್ತದೆ.'
                : 'Works seamlessly across Google Forms, quizzes, and public citizen service portals.'}
            </p>
          </div>

          {/* Card 3: Zero-Bypass Privacy */}
          <div className="bg-[#0b1329]/80 rounded-3xl p-7 border border-slate-800 hover:border-emerald-500/40 transition space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 flex items-center justify-center">
              <Shield className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white">
              {isKannada ? 'ಸಂಪೂರ್ಣ ಗೌಪ್ಯತೆ ಮತ್ತು ಭದ್ರತೆ' : 'Zero-Bypass Privacy'}
            </h3>
            <p className="text-slate-400 text-xs sm:text-sm leading-relaxed">
              {isKannada
                ? 'ಯಾವುದೇ ಒಟಿಪಿ ಅಥವಾ ಕ್ಯಾಪ್ಚಾ ಬೈಪಾಸ್ ಇಲ್ಲ. ನಿಮ್ಮ ಸ್ಪಷ್ಟ ಒಪ್ಪಿಗೆಯೊಂದಿಗೆ ಮಾತ್ರ ಸಲ್ಲಿಕೆ.'
                : 'Never bypasses OTP or CAPTCHA security. Form submission requires explicit consent.'}
            </p>
          </div>
        </div>
      </section>

      {/* 3. Clean Chrome Extension Installation Hub */}
      <ExtensionInstallGuide />
    </div>
  );
};
