// Listen for audio playback requests from background script
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === 'play-audio') {
    playAudio(msg.path, msg.volume);
  }
});

// Play audio and notify background when finished
function playAudio(path, volume) {
  const audio = document.getElementById('audioPlayer');
  audio.src = chrome.runtime.getURL(path);
  audio.volume = volume;
  
  audio.play()
    .then(() => {
      // Notify background script when audio finishes
      audio.onended = () => {
        chrome.runtime.sendMessage({ type: 'audio-finished' });
      };
    })
    .catch(err => console.error('Audio play failed:', err));
}