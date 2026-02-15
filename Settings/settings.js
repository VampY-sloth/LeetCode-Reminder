const DEFAULTS = {
  soundEnabled: true,
  volume: 0.7,
  openNewTab: true,
  snoozeMinutes: 10
};

// Load settings when page opens
document.addEventListener('DOMContentLoaded', () => {
  chrome.storage.sync.get(DEFAULTS, (opts) => {
    if (chrome.runtime.lastError) {
      console.error('Storage error:', chrome.runtime.lastError);
      return;
    }

    document.getElementById('soundEnabled').checked = opts.soundEnabled;
    document.getElementById('volume').value = opts.volume;
    document.getElementById('volumeValue').textContent = opts.volume.toFixed(1);
    document.getElementById('openNewTab').checked = opts.openNewTab;
    document.getElementById('snoozeMinutes').value = opts.snoozeMinutes;

    // Disable volume slider if sound is disabled
    document.getElementById('volume').disabled = !opts.soundEnabled;
  });

  // Update volume display as slider moves
  document.getElementById('volume').addEventListener('input', (e) => {
    document.getElementById('volumeValue').textContent =
      parseFloat(e.target.value).toFixed(1);
  });

  // Enable/disable volume slider based on sound checkbox
  document.getElementById('soundEnabled').addEventListener('change', (e) => {
    document.getElementById('volume').disabled = !e.target.checked;
  });

  // Save all settings
  document.getElementById('saveOptions').addEventListener('click', () => {
    const soundEnabled = document.getElementById('soundEnabled').checked;
    const volume = parseFloat(document.getElementById('volume').value);
    const openNewTab = document.getElementById('openNewTab').checked;
    const snoozeMinutes = parseInt(document.getElementById('snoozeMinutes').value);

    chrome.storage.sync.set(
      { soundEnabled, volume, openNewTab, snoozeMinutes },
      () => {
        if (chrome.runtime.lastError) {
          console.error('Storage error:', chrome.runtime.lastError);
          const status = document.getElementById('status');
          status.textContent = 'Error saving settings!';
          status.style.color = '#ef4444';
          return;
        }

        const status = document.getElementById('status');
        status.textContent = 'Settings saved successfully!';
        status.style.color = '#10b981';
        setTimeout(() => (status.textContent = ''), 2000);
      }
    );
  });
});