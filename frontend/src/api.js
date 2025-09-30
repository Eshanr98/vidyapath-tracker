const API_KEY_STORAGE = 'vp_api_key'
const API_BASE_STORAGE = 'vp_api_base'

export function getConfig() {
  return {
    apiKey: localStorage.getItem(API_KEY_STORAGE) || 'changeme-super-secret',
    base: localStorage.getItem(API_BASE_STORAGE) || 'http://localhost:8000'
  }
}

export function setConfig({ apiKey, base }) {
  if (apiKey) localStorage.setItem(API_KEY_STORAGE, apiKey)
  if (base) localStorage.setItem(API_BASE_STORAGE, base)
}

async function req(path, opts={}) {
  const { base, apiKey } = getConfig()
  const r = await fetch(base + path, {
    ...opts,
    headers: { 'Content-Type': 'application/json', 'X-API-Key': apiKey, ...(opts.headers || {}) }
  })
  if (!r.ok) throw new Error(await r.text())
  return r.json()
}

export const api = {
  rules: {
    list: () => req('/rules'),
    add: (rule) => req('/rules', { method: 'POST', body: JSON.stringify(rule) }),
    del: (id) => req('/rules/' + id, { method: 'DELETE' })
  },
  summary: (dateStr) => req('/summary/day' + (dateStr ? ('?date_str=' + dateStr) : '')),
  timer: {
    start: ({ label, category, minutes }) => req('/timer/start', { method: 'POST', body: JSON.stringify({ label, category, minutes }) })
  }
}
