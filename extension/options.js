function load() {
  chrome.storage.sync.get(['base', 'apiKey'], (cfg) => {
    document.getElementById('base').value = cfg.base || '';
    document.getElementById('apiKey').value = cfg.apiKey || '';
  });
}
document.getElementById('save').addEventListener('click', () => {
  const base = document.getElementById('base').value.trim();
  const apiKey = document.getElementById('apiKey').value.trim();
  chrome.storage.sync.set({ base, apiKey }, () => {
    document.getElementById('status').textContent = 'Saved.';
    setTimeout(() => document.getElementById('status').textContent = '', 1500);
  });
});
load();
