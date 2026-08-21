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
    <div className="space-y-0">
      <Hero />
      <VoicePlayground />
      <HowItWorks />
      <AccessibilityShowcase />
      <UseCases />
      <SecurityPrivacy />
      <ExtensionInstallGuide />
    </div>
  );
};
