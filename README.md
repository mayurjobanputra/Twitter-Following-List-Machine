# X Following Exporter

A Chrome extension to export your X (Twitter) following list to CSV with user details including username, display name, bio, and profile links.

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)

## Features

- ✅ Export complete following list to CSV
- 📊 Includes username, user ID, name, bio, followers, and following count
- 🤖 Human-like scrolling behavior to avoid detection
- 📈 Real-time progress tracking
- 🎯 Easy-to-use popup interface

## Installation

### Method 1: Load Unpacked Extension (Recommended)

1. **Download the Extension**
   - Clone or download this repository to your computer

2. **Open Chrome Extensions Page**
   - Open Chrome/Edge browser
   - Go to `chrome://extensions/`
   - Or click Menu (⋮) → Extensions → Manage Extensions

3. **Enable Developer Mode**
   - Toggle "Developer mode" in the top-right corner

4. **Load the Extension**
   - Click "Load unpacked"
   - Navigate to and select the folder containing this extension
   - The extension should now appear in your extensions list

5. **Pin the Extension** (Optional)
   - Click the puzzle piece icon in Chrome toolbar
   - Find "X Following Exporter"
   - Click the pin icon to keep it visible

## Usage

1. **Navigate to Your Following Page**
   - Go to X.com and log in
   - Navigate to your following page: `https://x.com/[your-username]/following`
   - Make sure the URL ends with `/following`

2. **Open the Extension Sidebar**
   - Click the extension icon in your Chrome toolbar
   - A sidebar will slide in from the right side of the page (like Phantom wallet)
   - The sidebar stays open even if you press ESC or click away
   - Click the icon again to close/toggle the sidebar

3. **Export Your Following List**
   - Click the "Export Following List" button in the sidebar
   - The extension will automatically scroll through your following list
   - Live progress with the last 5 accounts appears in real-time
   - You can stop collection anytime with the "Stop Collection" button

4. **View Progress & Data**
   - Watch live updates as accounts are collected
   - See username, name, and follower/following counts
   - Data is automatically saved to local storage
   - Click "View Saved Data" to see previously collected data

5. **Download CSV**
   - CSV automatically downloads when collection completes (or when stopped)
   - File name: `x-following-export.csv`
   - You can also download saved data later via "View Saved Data" button

## CSV Format

The exported CSV contains the following columns:

| Column | Description |
|--------|-------------|
| Username | User's @handle |
| User ID | User's unique ID (same as username) |
| Name | Display name |
| Bio | User's bio/description |
| Profile URL | Direct link to profile |

## How It Works

1. **Human-Like Behavior**: The extension uses randomized scroll speeds, natural pauses, and occasional reverse scrolling to mimic human browsing patterns
2. **Smart Scrolling**: Automatically detects when no new followers are loading and stops
3. **Duplicate Prevention**: Uses a Map to ensure each user is only exported once
4. **Safe Limits**: Stops after 5000 accounts or 8 consecutive scrolls with no new data

## Troubleshooting

### Extension Not Working
- Make sure you're on the correct URL: `x.com/[username]/following`
- Refresh the page and try again
- Check that the extension has the required permissions

### No Data Exported
- Ensure you're logged into X.com
- Make sure you have accounts you're following
- Try scrolling manually first to ensure the page loads

### Incomplete Export
- The extension stops when it detects no new accounts loading
- If you have many followers, the export may take several minutes
- Let the page fully load before starting the export

## Privacy & Security

- ✅ All data processing happens locally in your browser
- ✅ No data is sent to external servers
- ✅ Extension only runs when you activate it
- ✅ Only accesses x.com/twitter.com domains

## Technical Details

- **Manifest Version**: 3
- **Permissions**: activeTab, scripting
- **Host Permissions**: x.com/*, twitter.com/*
- **Languages**: JavaScript, HTML, CSS

## Notes

- **Sidebar Interface**: Extension uses a persistent sidebar (like Phantom wallet) instead of a popup
- **State Persistence**: Sidebar state persists even when you press ESC or click away
- **Human-like Behavior**: Mimics natural scrolling to avoid triggering rate limits
- **Local Storage**: All collected data is saved locally in chrome.storage
- **Export Time**: Varies based on number of following accounts (typically 1-5 minutes)
- **Stop Anytime**: Click "Stop Collection" to halt and export what's been collected
- **Maximum**: Recommended limit of 5000 accounts per export
- **Compatibility**: Works on both x.com and twitter.com domains
- **Reload Required**: After making changes to extension files, reload the extension in chrome://extensions

## Support

If you encounter issues:
1. Check that you're on the `/following` page
2. Ensure the extension has proper permissions
3. Try refreshing the page
4. Reload the extension in `chrome://extensions/`

## License

MIT License - Feel free to modify and distribute