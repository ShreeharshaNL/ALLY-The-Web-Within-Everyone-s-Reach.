/**
 * ALLY Extension Service Worker (Manifest V3 Background)
 * Handles global keyboard shortcuts, context menus, tab messaging, side panel activation, and state coordination.
 */

chrome.runtime.onInstalled.addListener(() => {
  chrome.action.setBadgeText({ text: '●' });
  chrome.action.setBadgeBackgroundColor({ color: '#059669' });

  chrome.contextMenus.create({
    id: 'relay-run-action',
    title: 'Run ALLY on this page',
    contexts: ['page', 'selection', 'editable'],
  });
});

// Handle context menu clicks
chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === 'relay-run-action' && tab?.id) {
    chrome.tabs.sendMessage(tab.id, { type: 'RUN_RELAY_ACTION' });
  }
});

// Enable opening side panel on extension icon click across all platforms
if (chrome.sidePanel && chrome.sidePanel.setPanelBehavior) {
  chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true }).catch((error) => console.error(error));
}

// Fallback action click handler to open side panel
chrome.action?.onClicked?.addListener(async (tab) => {
  if (tab.id && chrome.sidePanel) {
    try {
      await chrome.sidePanel.open({ tabId: tab.id });
    } catch (err) {
      console.warn('ALLY: Could not open sidePanel directly', err);
    }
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
      chrome.action.setBadgeBackgroundColor({ color: '#10b981', tabId: sender.tab.id });
    }
    sendResponse({ received: true });
  }
  return true;
});
