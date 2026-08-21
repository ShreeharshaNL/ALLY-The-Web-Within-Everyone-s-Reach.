/**
 * Relay Extension Service Worker (Manifest V3 Background)
 * Handles global keyboard shortcuts, tab messaging, and state coordination.
 */

// Listen for global keyboard shortcuts
chrome.commands?.onCommand.addListener((command) => {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (tabs[0]?.id) {
      chrome.tabs.sendMessage(tabs[0].id, {
        type: 'COMMAND_TRIGGERED',
        command
      });
    }
  });
});

// Relay message dispatcher
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'RELAY_STATUS_UPDATE') {
    if (sender.tab?.id) {
      const text = message.active ? 'ON' : '';
      chrome.action.setBadgeText({ text, tabId: sender.tab.id });
      chrome.action.setBadgeBackgroundColor({ color: '#059669', tabId: sender.tab.id });
    }
    sendResponse({ received: true });
  }
  return true;
});
