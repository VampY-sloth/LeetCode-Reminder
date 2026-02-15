# LeetCode Daily Reminder

A Chrome extension that helps you build a consistent LeetCode practice habit with smart scheduling and flexible snooze options.

![Version](https://img.shields.io/badge/version-2.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)
![Chrome](https://img.shields.io/badge/Chrome-Extension-orange)

## Features

### Smart Scheduling
Never miss a practice session on your schedule:
- **Every Day** - Daily reminders for consistent practice
- **Weekdays Only** - Automatically skips weekends
- **Custom Days** - Select specific days (e.g., Mon, Wed, Fri)

### Flexible Snooze
Life happens. Snooze when you need to:
- One-click snooze button directly on notification
- Customizable duration: 5, 10, 15, 20, or 30 minutes
- Snooze multiple times without losing your reminder

### Customizable Notifications
Make it work your way:
- Toggle notification sound on/off
- Adjustable volume control (0-100%)
- Optional auto-open LeetCode tab
- Clean, non-intrusive dark-themed interface

### Status Tracking
Always know what's next:
- Shows "Next reminder: Tomorrow at 10:00 AM"
- Test notification to preview settings
- Visual feedback for all actions

## Usage

### Initial Setup

1. Click the extension icon in your Chrome toolbar
2. Set your preferred reminder time (e.g., 10:00 AM)
3. Choose your schedule:
   - Select "Every Day" for daily practice
   - Select "Weekdays Only" to skip weekends
   - Select "Custom Days" and pick specific days
4. Check "Enable Daily Reminder"
5. Click "Save Settings"

### When Reminder Fires

**Notification appears with:**
- Reminder message
- "Snooze 10 min" button (customizable duration)
- Sound alert (if enabled)
- LeetCode tab automatically opens (if enabled)

**You can:**
- Click notification to dismiss and start solving
- Click "Snooze" to delay by X minutes
- Ignore notification (auto-dismisses in 10 seconds)

### Adjusting Settings

Click the "Settings" button to customize:
- **Sound Enable/Disable** - Toggle notification sound
- **Volume** - Adjust sound volume
- **Open Tab** - Control automatic tab opening
- **Snooze Duration** - Set snooze length (5-30 minutes)

## Screenshots

Add your screenshots here:
- Main popup interface
- Schedule selection options
- Settings page
- Notification with snooze button

## Technical Details

### Built With
- Chrome Extension Manifest V3
- Chrome APIs: Alarms, Notifications, Storage (sync), Offscreen Documents

### Key Features
- Service Worker for background processing
- Timezone-aware scheduling
- Proper error handling throughout
- Input validation and user feedback
- Progressive UI disclosure

## Troubleshooting

### Notification Not Showing
1. Check Chrome notification permissions
2. Verify "Enable Daily Reminder" is checked
3. Ensure today is in your schedule
4. Check DevTools Console (F12) for errors

### Sound Not Playing
1. Verify `sounds/reminder.wav` exists
2. Check sound is enabled in Settings
3. Ensure volume is not 0
4. Try WAV format (MP3 may not work)

### Alarm Not Firing
1. Verify "Enable Daily Reminder" is checked
2. Check time is set correctly
3. Ensure at least one day selected in Custom mode
4. Test: `chrome.alarms.getAll(console.log)` in DevTools

## Changelog

### Version 2.0
- Added smart scheduling (Every Day / Weekdays / Custom Days)
- Added snooze button with customizable duration
- Improved UI with expandable custom days
- Enhanced error handling and validation

### Version 1.0
- Initial release
- Basic daily reminder functionality
- Customizable notifications


## Author

**[Viplav Kumar Kashyap]**
- GitHub: (https://github.com/VampY-sloth)
- LinkedIn: (https://www.linkedin.com/in/viplav-kumar-kashyap-aa64b4215/)

Built for the coding community
