// Load saved data on sidebar open
document.addEventListener('DOMContentLoaded', async () => {
  const result = await chrome.storage.local.get(['collectedUsers', 'lastUpdate']);
  if (result.collectedUsers && result.collectedUsers.length > 0) {
    const viewBtn = document.getElementById('viewSavedBtn');
    viewBtn.textContent = `View Saved Data (${result.collectedUsers.length} accounts)`;
  }
});

// View saved data button
document.getElementById('viewSavedBtn').addEventListener('click', async () => {
  const result = await chrome.storage.local.get(['collectedUsers', 'lastUpdate']);
  if (result.collectedUsers && result.collectedUsers.length > 0) {
    const accountList = document.getElementById('accountList');
    const accounts = document.getElementById('accounts');
    
    accountList.style.display = 'block';
    accounts.innerHTML = result.collectedUsers.slice(0, 20).map(user => `
      <div style="padding: 8px; border-bottom: 1px solid #e1e8ed; font-size: 12px;">
        <div style="font-weight: bold; color: #0f1419;">@${user.username}</div>
        <div style="color: #536471; margin-top: 2px;">${user.name || ''}</div>
        <div style="color: #657786; font-size: 11px; margin-top: 2px;">
          ${user.followers || '0'} followers • ${user.following || '0'} following
        </div>
      </div>
    `).join('');
    
    if (result.collectedUsers.length > 20) {
      accounts.innerHTML += `<div style="padding: 8px; color: #657786; font-size: 11px; text-align: center;">Showing first 20 of ${result.collectedUsers.length} accounts</div>`;
    }
    
    showStatus(`Loaded ${result.collectedUsers.length} saved accounts`, 'success');
    
    // Generate and download CSV
    const csv = generateCSV(result.collectedUsers);
    downloadCSV(csv, 'x-following-export.csv');
  } else {
    showStatus('No saved data found', 'error');
  }
});

// Stop button handler
document.getElementById('stopBtn').addEventListener('click', async () => {
  chrome.runtime.sendMessage({ type: 'stopCollection' });
  showStatus('Stopping collection...', 'info');
});

document.getElementById('exportBtn').addEventListener('click', async () => {
  const btn = document.getElementById('exportBtn');
  const stopBtn = document.getElementById('stopBtn');
  const status = document.getElementById('status');
  const progress = document.getElementById('progress');
  
  // Disable export button, show stop button and progress
  btn.disabled = true;
  btn.textContent = 'Collecting...';
  stopBtn.style.display = 'block';
  progress.style.display = 'block';
  showStatus('Starting export...', 'info');
  
  // Send message to background to start collection
  chrome.runtime.sendMessage({ type: 'startCollection' });
});

// Listen for messages from parent window (via postMessage)
window.addEventListener('message', (event) => {
  const message = event.data;
  if (!message.type) return;
  
  const btn = document.getElementById('exportBtn');
  const status = document.getElementById('status');
  const progress = document.getElementById('progress');
  const progressFill = document.getElementById('progressFill');
  const progressText = document.getElementById('progressText');
  const accountList = document.getElementById('accountList');
  const accounts = document.getElementById('accounts');
  const stopBtn = document.getElementById('stopBtn');
  
  if (message.type === 'progress') {
    progressText.textContent = `Collected ${message.count} accounts...`;
    showStatus(`Found ${message.count} accounts`, 'info');
    
    // Show account list and add new accounts
    if (message.users && message.users.length > 0) {
      accountList.style.display = 'block';
      
      // Display latest accounts (show last 5)
      const latestAccounts = message.users.slice(-5).reverse();
      accounts.innerHTML = latestAccounts.map(user => `
        <div style="padding: 8px; border-bottom: 1px solid #e1e8ed; font-size: 12px;">
          <div style="font-weight: bold; color: #0f1419;">@${user.username}</div>
          <div style="color: #536471; margin-top: 2px;">${user.name || ''}</div>
          <div style="color: #657786; font-size: 11px; margin-top: 2px;">
            ${user.followers || '0'} followers • ${user.following || '0'} following
          </div>
        </div>
      `).join('');
    }
    
    // Store in chrome.storage
    chrome.storage.local.set({ 
      collectedUsers: message.users,
      lastUpdate: new Date().toISOString()
    });
  } else if (message.type === 'complete') {
    const users = message.users;
    
    // Generate CSV
    const csv = generateCSV(users);
    
    // Download CSV
    downloadCSV(csv, 'x-following-export.csv');
    
    const statusMessage = message.stopped ? 
      `Collection stopped. Exported ${users.length} accounts.` :
      `Successfully exported ${users.length} accounts!`;
    
    showStatus(statusMessage, 'success');
    progressText.textContent = `Export complete: ${users.length} accounts`;
    progressFill.style.width = '100%';
    stopBtn.style.display = 'none';
    
    setTimeout(() => {
      btn.disabled = false;
      btn.textContent = 'Export Following List';
      progress.style.display = 'none';
      showStatus('Ready to export', 'info');
    }, 3000);
  } else if (message.type === 'error') {
    showStatus('Error: ' + message.message, 'error');
    btn.disabled = false;
    btn.textContent = 'Export Following List';
    stopBtn.style.display = 'none';
    progress.style.display = 'none';
  }
});

function generateCSV(users) {
  const headers = ['Username', 'User ID', 'Name', 'Bio', 'Profile URL'];
  const rows = users.map(user => [
    escapeCsvField(user.username || ''),
    escapeCsvField(user.userId || ''),
    escapeCsvField(user.name || ''),
    escapeCsvField(user.bio || ''),
    `https://x.com/${user.username}`
  ]);
  
  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.join(','))
  ].join('\n');
  
  return csvContent;
}

function escapeCsvField(field) {
  if (field === null || field === undefined) return '';
  const str = String(field);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function downloadCSV(csvContent, filename) {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function showStatus(message, type) {
  const status = document.getElementById('status');
  status.textContent = message;
  status.className = 'status ' + type;
  status.style.display = 'block';
}