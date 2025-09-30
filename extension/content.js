// Content script: sends active-time samples every 15s when the tab is visible.
(function() {
  const INTERVAL = 15000;
  let accum = 0;
  let last = Date.now();
  let hidden = document.visibilityState !== 'visible';

  function getDomain(u) {
    try { return new URL(u).hostname.replace(/^www\./,''); } catch { return ''; }
  }

  function ytChannel() {
    try {
      // Works on watch & channel pages (most cases)
      const sel = document.querySelector('ytd-channel-name a, #owner-name a, #channel-name a');
      return sel ? sel.textContent.trim() : null;
    } catch { return null; }
  }

  document.addEventListener('visibilitychange', () => {
    hidden = document.visibilityState !== 'visible';
  });

  setInterval(() => {
    if (hidden) { last = Date.now(); return; }
    const now = Date.now();
    accum += (now - last);
    last = now;
    if (accum >= INTERVAL) {
      const dur = Math.round(accum/1000);
      accum = 0;
      const payload = {
        url: location.href,
        domain: getDomain(location.href),
        title: document.title,
        youtube_channel: ytChannel(),
        duration_sec: dur,
        ts_iso: new Date().toISOString()
      };
      chrome.runtime.sendMessage({ type: 'VP_SAMPLE', payload });
    }
  }, 2500);
})();
