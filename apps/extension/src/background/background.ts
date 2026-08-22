/**
 * Relay Extension Service Worker (Manifest V3 Background)
 * Handles global keyboard shortcuts, context menus, tab messaging, and state coordination.
 */

chrome.runtime.onInstalled.addListener(() => {
  chrome.action.setBadgeText({ text: '●' });
  chrome.action.setBadgeBackgroundColor({ color: '#059669' });

  chrome.contextMenus.create({
    id: 'relay-run-action',
    title: 'Run Relay on this page',
    contexts: ['page', 'selection', 'editable'],
  });
});

// Handle context menu clicks
chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === 'relay-run-action' && tab?.id) {
    chrome.tabs.sendMessage(tab.id, { type: 'RUN_RELAY_ACTION' });
  }
});

// Listen for global keyboard shortcuts
chrome.commands?.onCommand.addListener((command) => {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (tabs[0]?.id) {
      chrome.tabs.sendMessage(tabs[0].id, {
        type: 'COMMAND_TRIGGERED',
        command,
      });
    }
  });
});

// Relay message dispatcher
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'RELAY_STATUS_UPDATE') {
    if (sender.tab?.id) {
      const text = message.active ? 'ON' : '●';
      chrome.action.setBadgeText({ text, tabId: sender.tab.id });
      chrome.action.setBadgeBackgroundColor({ color: '#059669', tabId: sender.tab.id });
    }
    sendResponse({ received: true });
  }
  return true;
});
