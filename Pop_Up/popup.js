const MINUTES_IN_DAY = 24 * 60;

// Calculate next alarm time based on user's chosen hours and minutes
function getNextAlarmTime(hours, minutes) {
  const now = new Date();
  const alarm = new Date();
  alarm.setHours(parseInt(hours), parseInt(minutes), 0, 0);
  if (alarm < now) alarm.setDate(alarm.getDate() + 1);
  return alarm.getTime();
}

// Format date for display
function formatAlarmTime(timestamp) {
  const date = new Date(timestamp);
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  
  let dayText = '';
  if (date.toDateString() === today.toDateString()) {
    dayText = 'Today';
  } else if (date.toDateString() === tomorrow.toDateString()) {
    dayText = 'Tomorrow';
  } else {
    dayText = date.toLocaleDateString();
  }
  
  const timeText = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  return `${dayText} at ${timeText}`;
}

// Display current alarm status
function updateAlarmStatus() {
  chrome.alarms.get('dailyReminder', (alarm) => {
    const statusDiv = document.getElementById('status');
    if (alarm && alarm.scheduledTime) {
      statusDiv.textContent = `Next reminder: ${formatAlarmTime(alarm.scheduledTime)}`;
      statusDiv.style.color = '#9ca3af';
    } else {
      statusDiv.textContent = 'No reminder scheduled';
      statusDiv.style.color = '#9ca3af';
    }
  });
}

// Toggle custom days visibility
function toggleCustomDays() {
  const scheduleCustom = document.getElementById('scheduleCustom');
  const customDaysContainer = document.getElementById('customDaysContainer');
  
  if (scheduleCustom.checked) {
    customDaysContainer.style.display = 'block';
  } else {
    customDaysContainer.style.display = 'none';
  }
}

// Load saved settings when popup opens
document.addEventListener('DOMContentLoaded', () => {
  chrome.storage.sync.get(
    { 
      reminderTime: '10:00',
      enableReminder: false,
      scheduleType: 'everyday',
      customDays: [1, 2, 3, 4, 5]
    },
    (result) => {
      if (chrome.runtime.lastError) {
        console.error('Storage error:', chrome.runtime.lastError);
        return;
      }
      
      document.getElementById('reminderTime').value = result.reminderTime;
      document.getElementById('enableReminder').checked = result.enableReminder;
      
      // Set schedule radio
      document.getElementById('schedule' + result.scheduleType.charAt(0).toUpperCase() + result.scheduleType.slice(1)).checked = true;
      
      // Set custom days checkboxes
      const dayCheckboxes = document.querySelectorAll('.day-check');
      dayCheckboxes.forEach(checkbox => {
        checkbox.checked = result.customDays.includes(parseInt(checkbox.value));
      });
      
      toggleCustomDays();
      updateAlarmStatus();
    }
  );

  // Schedule radio change listeners
  document.querySelectorAll('input[name="schedule"]').forEach(radio => {
    radio.addEventListener('change', toggleCustomDays);
  });

  // Open settings page
  document.getElementById('settingsBtn').addEventListener('click', () => {
    chrome.tabs.create({ url: 'Settings/settings.html' });
  });
});

// Save settings and create/update alarm
document.getElementById('saveBtn').addEventListener('click', () => {
  const time = document.getElementById('reminderTime').value;
  const enabled = document.getElementById('enableReminder').checked;
  const status = document.getElementById('status');

  // Validate time input
  if (!time) {
    status.textContent = 'Please select a reminder time!';
    status.style.color = '#ef4444';
    setTimeout(() => updateAlarmStatus(), 2000);
    return;
  }

  // Get schedule settings
  const scheduleType = document.querySelector('input[name="schedule"]:checked').value;
  const customDays = Array.from(document.querySelectorAll('.day-check:checked')).map(cb => parseInt(cb.value));

  // Validate custom days
  if (scheduleType === 'custom' && customDays.length === 0) {
    status.textContent = 'Please select at least one day!';
    status.style.color = '#ef4444';
    setTimeout(() => updateAlarmStatus(), 2000);
    return;
  }

  chrome.storage.sync.set(
    { 
      reminderTime: time,
      enableReminder: enabled,
      scheduleType: scheduleType,
      customDays: customDays
    },
    () => {
      if (chrome.runtime.lastError) {
        console.error('Storage error:', chrome.runtime.lastError);
        status.textContent = 'Error saving settings!';
        status.style.color = '#ef4444';
        return;
      }

      // Clear existing alarm
      chrome.alarms.clear('dailyReminder', () => {
        if (!enabled) {
          status.textContent = 'Reminder disabled';
          status.style.color = '#9ca3af';
          setTimeout(() => updateAlarmStatus(), 1500);
          return;
        }

        // Create new alarm
        const [h, m] = time.split(':');
        chrome.alarms.create('dailyReminder', {
          when: getNextAlarmTime(h, m),
          periodInMinutes: MINUTES_IN_DAY
        });

        // Verify alarm was created
        chrome.alarms.get('dailyReminder', (alarm) => {
          if (alarm) {
            status.textContent = 'Settings saved!';
            status.style.color = '#10b981';
            setTimeout(() => updateAlarmStatus(), 1500);
          } else {
            status.textContent = 'Error creating alarm!';
            status.style.color = '#ef4444';
          }
        });
      });
    }
  );
});

// Test notification with same method as real alarm
document.getElementById('testBtn').addEventListener('click', () => {
  chrome.storage.sync.get(
    { soundEnabled: true, volume: 0.7, openNewTab: false },
    (opts) => {
      if (chrome.runtime.lastError) {
        console.error('Storage error:', chrome.runtime.lastError);
        return;
      }

      // Show test notification
      chrome.notifications.create('leetcode-test-' + Date.now(), {
        type: 'basic',
        iconUrl: 'Assets/leetcode_icon.png',
        title: 'LeetCode Reminder (Test)',
        message: 'This is a test notification.',
        requireInteraction: false,
        priority: 2,
        buttons: [
          { title: 'Snooze 10 min' }
        ]
      }, (notificationId) => {
        if (notificationId) {
          setTimeout(() => {
            chrome.notifications.clear(notificationId);
          }, 5000);
        }
      });

      // Play sound using background script method
      if (opts.soundEnabled) {
        chrome.runtime.sendMessage({
          type: 'test-audio',
          volume: opts.volume
        });
      }
    }
  );
});

// Handle test audio request in background context
chrome.runtime.onMessage.addListener((msg) => {
  if (msg.type === 'test-audio') {
    playAudioViaOffscreen('Assets/reminder.wav', msg.volume);
  }
});

// Create offscreen document for test audio
async function playAudioViaOffscreen(audioPath, volume) {
  try {
    await chrome.offscreen.createDocument({
      url: 'Off_Screen/offscreen.html',
      reasons: ['AUDIO_PLAYBACK'],
      justification: 'Play test notification sound'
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