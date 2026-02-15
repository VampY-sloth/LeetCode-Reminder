const MINUTES_IN_DAY = 24 * 60;

// Calculate next alarm time based on user's chosen hours and minutes
function getNextAlarmTime(hours, minutes) {
  const now = new Date();
  const alarm = new Date();
  alarm.setHours(parseInt(hours), parseInt(minutes), 0, 0);
  if (alarm < now) alarm.setDate(alarm.getDate() + 1);
  return alarm.getTime();
}

// Check if today is an enabled day based on schedule settings
function isTodayEnabled(scheduleType, customDays) {
  const today = new Date().getDay(); // 0=Sunday, 6=Saturday
  
  if (scheduleType === 'everyday') return true;
  
  if (scheduleType === 'weekdays') {
    return today >= 1 && today <= 5; // Mon-Fri
  }
  
  if (scheduleType === 'custom' && customDays) {
    return customDays.includes(today);
  }
  
  return true;
}

// Set up alarm when extension is installed or updated
chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.sync.get(['reminderTime', 'enableReminder'], (result) => {
    if (chrome.runtime.lastError) {
      console.error('Storage error:', chrome.runtime.lastError);
      return;
    }
    
    if (!result.enableReminder || !result.reminderTime) return;

    const [hours, minutes] = result.reminderTime.split(':');

    chrome.alarms.get('dailyReminder', (existingAlarm) => {
      if (existingAlarm) return;

      chrome.alarms.create('dailyReminder', {
        when: getNextAlarmTime(hours, minutes),
        periodInMinutes: MINUTES_IN_DAY
      });
    });
  });
});

// Handle alarm trigger
chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === 'dailyReminder') {
    handleDailyReminder();
  } else if (alarm.name === 'snoozeReminder') {
    handleSnoozeReminder();
  }
});

// Handle daily reminder alarm
function handleDailyReminder() {
  chrome.storage.sync.get(
    { 
      soundEnabled: true, 
      volume: 0.7, 
      openNewTab: true,
      scheduleType: 'everyday',
      customDays: [1, 2, 3, 4, 5] // Mon-Fri default
    },
    (opts) => {
      if (chrome.runtime.lastError) {
        console.error('Storage error:', chrome.runtime.lastError);
        return;
      }

      // Check if today is an enabled day
      if (!isTodayEnabled(opts.scheduleType, opts.customDays)) {
        console.log('Skip Today');
        return;
      }

      showReminderNotification(opts);
    }
  );
}

// Handle snoozed reminder
function handleSnoozeReminder() {
  chrome.storage.sync.get(
    { soundEnabled: true, volume: 0.7, openNewTab: true },
    (opts) => {
      if (chrome.runtime.lastError) {
        console.error('Storage error:', chrome.runtime.lastError);
        return;
      }
      showReminderNotification(opts);
    }
  );
}

// Show notification with snooze button
function showReminderNotification(opts) {
  // Open LeetCode tab if enabled
  if (opts.openNewTab) {
    chrome.tabs.create({ url: 'https://leetcode.com/problemset/' });
  }

  // Show notification with snooze button
  chrome.notifications.create('leetcode-reminder-' + Date.now(), {
    type: 'basic',
    iconUrl: 'Assests/leetcode_icon.png',
    title: 'LeetCode Daily Reminder',
    message: 'Time to solve your daily LeetCode question!',
    requireInteraction: false,
    priority: 2,
    buttons: [
      { title: 'Snooze 10 min' }
    ]
  }, (notificationId) => {
    if (notificationId) {
      setTimeout(() => {
        chrome.notifications.clear(notificationId);
      }, 10000);
    }
  });

  // Play sound via offscreen document if enabled
  if (opts.soundEnabled) {
    playAudioViaOffscreen('Assets/reminder.wav', opts.volume);
  }
}

// Handle notification button clicks (snooze)
chrome.notifications.onButtonClicked.addListener((notificationId, buttonIndex) => {
  if (buttonIndex === 0) { // Snooze button
    chrome.storage.sync.get({ snoozeMinutes: 10 }, (result) => {
      const snoozeTime = Date.now() + (result.snoozeMinutes * 60 * 1000);
      
      chrome.alarms.create('snoozeReminder', {
        when: snoozeTime
      });
      
      chrome.notifications.clear(notificationId);
      
      // Show snooze confirmation
      chrome.notifications.create('snooze-confirmation', {
        type: 'basic',
        iconUrl: 'Assests/leetcode_icon.png',
        title: 'Reminder Snoozed',
        message: `Snoozed for ${result.snoozeMinutes} minutes`,
        priority: 1
      }, (confirmId) => {
        setTimeout(() => chrome.notifications.clear(confirmId), 3000);
      });
    });
  }
});

// Create offscreen document and play audio
async function playAudioViaOffscreen(audioPath, volume) {
  try {
    await chrome.offscreen.createDocument({
      url: 'Off_Screen/offscreen.html',
      reasons: ['AUDIO_PLAYBACK'],
      justification: 'Play reminder notification sound'
    });
  } catch (error) {
    if (!error.message.includes('Only a single offscreen')) {
      console.error('Offscreen document error:', error);
      return;
    }
  }

  chrome.runtime.sendMessage({
    type: 'play-audio',
    path: audioPath,
    volume: volume
  });
}

// Close offscreen document when audio finishes to free resources
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === 'audio-finished') {
    chrome.offscreen.closeDocument().catch(() => {});
  }
});