import React from 'react';
import { CitizenPortal } from '../components/demo/CitizenPortal';
import { DemoRelayAssistant } from '../components/demo/DemoRelayAssistant';

export const CitizenPortalDemoPage: React.FC = () => {
  return (
    <div className="relative">
      <CitizenPortal />
      <DemoRelayAssistant />
    </div>
  );
};
