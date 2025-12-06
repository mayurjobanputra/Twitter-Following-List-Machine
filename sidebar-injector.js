// Check if sidebar already exists
if (document.getElementById('x-exporter-sidebar')) {
  // Sidebar exists, remove it
  const sidebar = document.getElementById('x-exporter-sidebar');
  sidebar.remove();
  chrome.runtime.sendMessage({ type: 'sidebarClosed' });
} else {
  // Create sidebar
  const sidebar = document.createElement('iframe');
  sidebar.id = 'x-exporter-sidebar';
  sidebar.src = chrome.runtime.getURL('sidebar.html');
  sidebar.style.cssText = `
    position: fixed;
    top: 0;
    right: 0;
    width: 400px;
    height: 100vh;
    border: none;
    border-left: 1px solid #e1e8ed;
    z-index: 2147483647;
    background: white;
    box-shadow: -2px 0 8px rgba(0, 0, 0, 0.1);
  `;
  
  document.body.appendChild(sidebar);
  
  // Listen for messages to forward to sidebar
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.type === 'closeSidebar') {
      sidebar.remove();
      chrome.runtime.sendMessage({ type: 'sidebarClosed' });
    } else if (message.type === 'progress' || message.type === 'complete' || message.type === 'error') {
      // Forward to sidebar iframe
      sidebar.contentWindow.postMessage(message, '*');
    }
  });
}