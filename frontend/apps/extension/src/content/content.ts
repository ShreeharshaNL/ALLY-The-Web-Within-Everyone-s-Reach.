import React from 'react';
import { createRoot } from 'react-dom/client';
import { InPageRelay } from './inpage_relay';

// Toast Notification Injector
function showRelayToast(message: string) {
  const existing = document.getElementById('relay-toast-notification');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.id = 'relay-toast-notification';
  toast.textContent = message;
  toast.style.cssText = `
    position: fixed;
    bottom: 24px;
    right: 24px;
    background: #059669;
    color: #ffffff;
    padding: 12px 20px;
    border-radius: 12px;
    font-family: system-ui, -apple-system, sans-serif;
    font-size: 14px;
    font-weight: 600;
    box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.3);
    z-index: 2147483647;
    transition: all 0.3s ease;
  `;
  document.body.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

// Listen for background service worker triggers
if (typeof chrome !== 'undefined' && chrome.runtime?.onMessage) {
  chrome.runtime.onMessage.addListener((msg) => {
    if (msg.type === 'RUN_RELAY_ACTION') {
      showRelayToast('Relay is active on this page');
    }
  });
}

// Avoid double injection
if (!document.getElementById('relay-accessibility-root')) {
  const container = document.createElement('div');
  container.id = 'relay-accessibility-root';
  document.body.appendChild(container);

  const root = createRoot(container);
  root.render(React.createElement(InPageRelay));
}
