import React from 'react';
import { createRoot } from 'react-dom/client';
import { InPageRelay } from './inpage_relay';

// Avoid double injection
if (!document.getElementById('relay-accessibility-root')) {
  const container = document.createElement('div');
  container.id = 'relay-accessibility-root';
  document.body.appendChild(container);

  const root = createRoot(container);
  root.render(React.createElement(InPageRelay));
}
