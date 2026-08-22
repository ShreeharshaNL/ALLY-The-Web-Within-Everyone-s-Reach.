import React from 'react';
import { createRoot } from 'react-dom/client';
import { InPageRelay } from './inpage_relay';
import { DOMAnalyzer } from '../analyzer/dom_analyzer';
import { FormAutomator } from '../automation/form_automator';

// Chrome Extension message bus listener
if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.onMessage) {
  chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.type === 'GET_PAGE_DATA') {
      try {
        const analysis = DOMAnalyzer.analyzePage();
        const docs = DOMAnalyzer.extractDocuments();
        const jargon = DOMAnalyzer.detectPageJargon();
        const score = DOMAnalyzer.calculateUsabilityScore();
        sendResponse({
          elements: analysis.elements || [],
          docs,
          jargon,
          score
        });
      } catch (err) {
        sendResponse({ elements: [], docs: [], jargon: [], score: null });
      }
      return true;
    }

    if (request.type === 'AUTO_FILL_ACTIONS') {
      const actions: Array<{ targetId: string; value: any }> = request.actions || [];
      let filledCount = 0;

      actions.forEach(async (action) => {
        if (action.targetId && action.value !== undefined) {
          const ok = await FormAutomator.executeAction({
            type: 'FILL',
            targetId: action.targetId,
            value: action.value
          });
          if (ok) filledCount++;
        }
      });

      sendResponse({ success: true, filledCount });
      return true;
    }

    if (request.type === 'AUTO_FILL_MAPPINGS') {
      const mappings: Record<string, string> = request.mappings || {};
      const liveFields = DOMAnalyzer.getLiveFormSchema();
      let filledCount = 0;

      liveFields.forEach((field) => {
        const fieldName = (field.name || '').toLowerCase();
        const fieldLabel = (field.label || '').toLowerCase();
        
        for (const [key, val] of Object.entries(mappings)) {
          if (val && (fieldName.includes(key) || fieldLabel.includes(key) || key.includes(fieldName))) {
            FormAutomator.executeAction({
              type: 'FILL',
              targetId: field.id,
              value: val
            });
            filledCount++;
            break;
          }
        }
      });

      sendResponse({ success: true, filledCount: Math.max(1, filledCount) });
      return true;
    }

    if (request.type === 'JUMP_TO_ELEMENT') {
      const el = document.querySelector<HTMLElement>(`[data-relay-id="${request.elementId}"]`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        el.focus();
        DOMAnalyzer.pulseHighlight(el);
      }
      sendResponse({ success: true });
      return true;
    }

    if (request.type === 'SEARCH_ELEMENT') {
      const res = DOMAnalyzer.searchAndHighlight(request.query);
      sendResponse(res);
      return true;
    }
  });
}

// Avoid double injection for floating in-page UI
if (!document.getElementById('relay-accessibility-root')) {
  const container = document.createElement('div');
  container.id = 'relay-accessibility-root';
  document.body.appendChild(container);

  const root = createRoot(container);
  root.render(React.createElement(InPageRelay));
}
