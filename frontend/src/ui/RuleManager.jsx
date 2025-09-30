import React, { useEffect, useState } from 'react'
import { api } from '../api.js'

export function RuleManager({ onChange }) {
  const [rules, setRules] = useState([])
  const [form, setForm] = useState({ rule_type: 'domain', pattern: '', category: 'study', label: '' })
  async function load() { setRules(await api.rules.list()) }
  useEffect(() => { load() }, [])

  return (
    <div>
      <h3 style={{marginTop:0}}>Rules</h3>
      <div style={{display:'grid', gap:8}}>
        <select className="input" value={form.rule_type} onChange={e => setForm({...form, rule_type: e.target.value})}>
          <option value="domain">Domain (e.g., wikipedia.org)</option>
          <option value="youtube_channel">YouTube Channel (exact name)</option>
        </select>
        <input className="input" placeholder="Pattern" value={form.pattern} onChange={e => setForm({...form, pattern: e.target.value})} />
        <select className="input" value={form.category} onChange={e => setForm({...form, category: e.target.value})}>
          <option value="study">study</option>
          <option value="work">work</option>
          <option value="distraction">distraction</option>
          <option value="other">other</option>
        </select>
        <input className="input" placeholder="Optional label" value={form.label} onChange={e => setForm({...form, label: e.target.value})} />
        <button className="btn btn-primary" onClick={async () => {
          if (!form.pattern.trim()) return alert('Enter a pattern')
          await api.rules.add(form); setForm({ ...form, pattern: '', label: '' }); await load(); onChange && onChange()
        }}>Add Rule</button>
      </div>

      <div style={{marginTop:12}}>
        {!rules.length ? <p>No rules yet.</p> : (
          <table width="100%" cellPadding="8">
            <thead><tr><th align="left">Type</th><th align="left">Pattern</th><th align="left">Category</th><th align="left">Label</th><th></th></tr></thead>
            <tbody>
              {rules.map(r => (
                <tr key={r.id} style={{borderTop:'1px solid var(--line)'}}>
                  <td>{r.rule_type}</td>
                  <td>{r.pattern}</td>
                  <td>{r.category}</td>
                  <td>{r.label || '—'}</td>
                  <td align="right"><button className="btn" onClick={async () => { await api.rules.del(r.id); await load(); onChange && onChange() }}>Delete</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
