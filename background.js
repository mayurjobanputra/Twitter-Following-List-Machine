// Track which tabs have the sidebar open
const sidebarState = new Map();

chrome.action.onClicked.addListener(async (tab) => {
  const tabId = tab.id;
  
  // Toggle sidebar
  if (sidebarState.get(tabId)) {
    // Close sidebar
    await chrome.tabs.sendMessage(tabId, { type: 'closeSidebar' });
    sidebarState.delete(tabId);
  } else {
    // Open sidebar
    await chrome.scripting.executeScript({
      target: { tabId },
      files: ['sidebar-injector.js']
    });
    sidebarState.set(tabId, true);
  }
});

// Handle messages from sidebar and content scripts
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'startCollection') {
    // Forward to content script
    chrome.tabs.query({ active: true, currentWindow: true }, async (tabs) => {
      if (tabs[0]) {
        await chrome.scripting.executeScript({
          target: { tabId: tabs[0].id },
          files: ['content.js']
        });
      }
    });
  } else if (message.type === 'stopCollection') {
    // Forward stop message to content script
    chrome.tabs.query({ active: true, currentWindow: true }, async (tabs) => {
      if (tabs[0]) {
        await chrome.tabs.sendMessage(tabs[0].id, { type: 'stop' });
      }
    });
  } else if (message.type === 'progress' || message.type === 'complete' || message.type === 'error') {
    // Forward progress/complete/error messages to sidebar
    chrome.tabs.query({ active: true, currentWindow: true }, async (tabs) => {
      if (tabs[0]) {
        await chrome.tabs.sendMessage(tabs[0].id, message);
      }
    });
  } else if (message.type === 'sidebarClosed') {
    sidebarState.delete(sender.tab.id);
  }
  
  return true;
});

// Clean up when tab is closed
chrome.tabs.onRemoved.addListener((tabId) => {
  sidebarState.delete(tabId);
});