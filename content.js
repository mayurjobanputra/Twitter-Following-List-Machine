(async function() {
  console.log('X Following Exporter: Starting...');
  
  // Check if we're on a following page
  const url = window.location.href;
  const urlPattern = /^https?:\/\/(x\.com|twitter\.com)\/\w+\/following/;
  if (!urlPattern.test(url)) {
    chrome.runtime.sendMessage({
      type: 'error',
      message: 'Please navigate to your Following page (x.com/[username]/following)'
    });
    return;
  }
  
  // Stop flag for manual interruption
  let shouldStop = false;
  
  // Listen for stop message from popup
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.type === 'stop') {
      shouldStop = true;
      sendResponse({ stopped: true });
    }
  });
  
  const users = new Map(); // Use Map to avoid duplicates
  let lastCount = 0;
  let scrollAttempts = 0;
  const maxScrollAttempts = 50; // Maximum scroll attempts to prevent infinite loops
  
  // Function to extract user data from a cellInnerDiv
  function extractUserData(cell) {
    try {
      // Find all profile links and get the first valid one
      const profileLinks = cell.querySelectorAll('a[href^="/"]');
      let username = null;
      
      for (const link of profileLinks) {
        const href = link.getAttribute('href');
        if (!href) continue;
        
        // Extract username (should be format: /username)
        const match = href.match(/^\/([a-zA-Z0-9_]+)$/);
        if (match && match[1] !== 'home' && match[1] !== 'explore' && match[1] !== 'notifications') {
          username = match[1];
          break;
        }
      }
      
      if (!username) return null;
      
      // Extract name
      const nameElement = cell.querySelector('[dir="ltr"] span span');
      const name = nameElement ? nameElement.textContent.trim() : '';
      
      // Extract bio
      const bioElement = cell.querySelector('[data-testid="UserDescription"]');
      const bio = bioElement ? bioElement.textContent.trim() : '';
      
      // Extract follower/following counts with multiple strategies
      let followers = '0';
      let following = '0';
      
      // Strategy 1: Look for links with verified_followers or following in href
      const statsLinks = cell.querySelectorAll('a[href*="/verified_followers"], a[href*="/following"]');
      statsLinks.forEach(link => {
        const text = link.textContent.trim();
        const href = link.getAttribute('href');
        
        if (href && href.includes('/verified_followers')) {
          const match = text.match(/([\d,\.]+[KMB]?)\s*Followers?/i);
          if (match) followers = match[1];
        } else if (href && href.includes('/following')) {
          const match = text.match(/([\d,\.]+[KMB]?)\s*Following/i);
          if (match) following = match[1];
        }
      });
      
      // Strategy 2: Look for spans with "Follower" or "Following" text
      if (followers === '0' || following === '0') {
        const allSpans = cell.querySelectorAll('span');
        allSpans.forEach(span => {
          const text = span.textContent.trim();
          
          // Match patterns like "1.2K Followers" or "500 Following"
          if (text.match(/^[\d,\.]+[KMB]?\s+Followers?$/i)) {
            const match = text.match(/([\d,\.]+[KMB]?)/);
            if (match && followers === '0') followers = match[1];
          } else if (text.match(/^[\d,\.]+[KMB]?\s+Following$/i)) {
            const match = text.match(/([\d,\.]+[KMB]?)/);
            if (match && following === '0') following = match[1];
          }
        });
      }
      
      // Strategy 3: Look for the stats row (usually contains both stats together)
      if (followers === '0' || following === '0') {
        const textContent = cell.textContent;
        const followerMatch = textContent.match(/([\d,\.]+[KMB]?)\s*Followers?/i);
        const followingMatch = textContent.match(/([\d,\.]+[KMB]?)\s*Following/i);
        
        if (followerMatch && followers === '0') followers = followerMatch[1];
        if (followingMatch && following === '0') following = followingMatch[1];
      }
      
      return {
        username,
        userId: username, // userId is same as username for X
        name,
        bio,
        followers,
        following
      };
    } catch (error) {
      console.error('Error extracting user data:', error);
      return null;
    }
  }
  
  // Helper function to generate random delays that mimic human behavior
  function randomDelay(min, max) {
    return Math.floor(Math.random() * (max - min + 1) + min);
  }
  
  // Helper function to generate random scroll distance
  function randomScrollDistance() {
    // Vary between 300-800px to mimic natural scrolling
    return Math.floor(Math.random() * 500) + 300;
  }
  
  // Function to simulate human-like scrolling with smooth motion
  function smoothScroll(distance) {
    return new Promise((resolve) => {
      const start = window.pageYOffset;
      const target = start + distance;
      const duration = randomDelay(400, 750); // Random scroll duration (2x faster)
      const startTime = performance.now();
      
      function easeInOutQuad(t) {
        return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
      }
      
      function scroll() {
        const currentTime = performance.now();
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = easeInOutQuad(progress);
        
        window.scrollTo(0, start + (distance * eased));
        
        if (progress < 1) {
          requestAnimationFrame(scroll);
        } else {
          resolve();
        }
      }
      
      requestAnimationFrame(scroll);
    });
  }
  
  // Function to scroll and collect data with human-like behavior
  async function scrollAndCollect() {
    let consecutiveNoChange = 0;
    
    while (consecutiveNoChange < 8 && users.size < 5000 && !shouldStop) {
      // Find all user cells using cellInnerDiv
      const cells = document.querySelectorAll('[data-testid="cellInnerDiv"]');
      
      // Extract data from each cell
      cells.forEach(cell => {
        const userData = extractUserData(cell);
        if (userData && userData.username) {
          users.set(userData.username, userData);
        }
      });
      
      // Send progress update with user data
      if (users.size !== lastCount) {
        lastCount = users.size;
        consecutiveNoChange = 0;
        chrome.runtime.sendMessage({
          type: 'progress',
          count: users.size,
          users: Array.from(users.values())
        });
      } else {
        consecutiveNoChange++;
      }
      
      // Random pause to mimic reading (occasionally)
      if (Math.random() < 0.15) {
        await new Promise(resolve => setTimeout(resolve, randomDelay(500, 1250)));
      }
      
      // Perform smooth scroll with random distance
      const scrollDistance = randomScrollDistance();
      await smoothScroll(scrollDistance);
      
      // Random delay between scrolls (mimic human reading/browsing) - 2x faster
      const delay = randomDelay(600, 1500);
      await new Promise(resolve => setTimeout(resolve, delay));
      
      // Occasionally scroll up a bit (like humans do when they overshoot)
      if (Math.random() < 0.1) {
        await smoothScroll(-randomDelay(100, 300));
        await new Promise(resolve => setTimeout(resolve, randomDelay(250, 500)));
      }
    }
    
    // Final collection after scrolling complete
    await new Promise(resolve => setTimeout(resolve, 2000));
    const finalCells = document.querySelectorAll('[data-testid="cellInnerDiv"]');
    finalCells.forEach(cell => {
      const userData = extractUserData(cell);
      if (userData && userData.username) {
        users.set(userData.username, userData);
      }
    });
  }
  
  // Start the collection process
  try {
    await scrollAndCollect();
    
    const userArray = Array.from(users.values());
    
    if (userArray.length === 0) {
      chrome.runtime.sendMessage({
        type: 'error',
        message: 'No following accounts found. Make sure you are on your Following page.'
      });
    } else {
      const message = shouldStop ?
        `Collection stopped. Exported ${userArray.length} accounts collected so far.` :
        `Successfully exported ${userArray.length} accounts!`;
      
      chrome.runtime.sendMessage({
        type: 'complete',
        users: userArray,
        stopped: shouldStop
      });
      
      console.log(message);
    }
  } catch (error) {
    chrome.runtime.sendMessage({
      type: 'error',
      message: error.message
    });
  }
})();