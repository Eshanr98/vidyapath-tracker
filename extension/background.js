// Stores settings in chrome.storage: { base, apiKey }
async function getCfg() {
  return new Promise(resolve => chrome.storage.sync.get(['base', 'apiKey'], resolve));
}
async function postSample(sample) {
  const { base, apiKey } = await getCfg();
  if (!base || !apiKey) return;
  try {
    await fetch((base + '/track/sample'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-API-Key': apiKey },
      body: JSON.stringify(sample)
    });
  } catch (e) {
    // Ignore network errors on background worker
  }
}

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg && msg.type === 'VP_SAMPLE') {
    postSample(msg.payload);
  }
});
