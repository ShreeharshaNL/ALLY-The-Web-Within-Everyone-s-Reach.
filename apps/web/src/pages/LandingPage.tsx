import React from 'react';
import { Hero } from '../components/landing/Hero';
import { VoicePlayground } from '../components/landing/VoicePlayground';
import { HowItWorks } from '../components/landing/HowItWorks';
import { AccessibilityShowcase } from '../components/landing/AccessibilityShowcase';
import { UseCases } from '../components/landing/UseCases';
import { SecurityPrivacy } from '../components/landing/SecurityPrivacy';
import { ExtensionInstallGuide } from '../components/landing/ExtensionInstallGuide';

export const LandingPage: React.FC = () => {
  return (
    <div className="space-y-0 bg-[#030712] text-slate-100 font-sans selection:bg-emerald-500 selection:text-black">
      {/* 1. Hero with Real Citizen Student Photography */}
      <Hero />

      {/* 2. Interactive Voice & Mistake Recovery Playground */}
      <VoicePlayground />

      {/* 3. How ALLY Works: DOM Parsing & Gemini AI Reasoning */}
      <HowItWorks />

      {/* 4. Purpose-Built Accessibility Showcase with Authentic Elder Photography */}
      <AccessibilityShowcase />

      {/* 5. Real-World Citizen Services & Google Forms Use Cases */}
      <UseCases />

      {/* 6. Zero-Bypass Privacy & Security Vault */}
      <SecurityPrivacy />

      {/* 7. Chrome Extension Quick Installation Guide */}
      <ExtensionInstallGuide />
    </div>
  );
};
