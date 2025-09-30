import React, { useEffect, useMemo, useState } from 'react'
import { api, getConfig, setConfig } from '../api.js'
import { PieChart } from './PieChart.jsx'
import { RuleManager } from './RuleManager.jsx'

function toHMS(sec) {
  const h = Math.floor(sec/3600)
  const m = Math.floor((sec%3600)/60)
  const s = sec%60
  return [h,m,s].map(n => String(n).padStart(2,'0')).join(':')
}

export default function App() {
  const [totals, setTotals] = useState([])
  const [loading, setLoading] = useState(false)
  const [cfg, setCfg] = useState(getConfig())
  const [timer, setTimer] = useState({ label: '', category: 'study', minutes: 25 })
  const date = new Date().toISOString().slice(0,10)

  async function refresh() {
    setLoading(true)
    try {
      const d = await api.summary(date)
      setTotals(d.totals)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { refresh() }, [])

  const pieData = useMemo(() => {
    const catTotals = {}
    totals.forEach(t => {
      catTotals[t.category] = (catTotals[t.category] || 0) + t.total_sec
    })
    const labels = Object.keys(catTotals)
    const data = labels.map(l => Math.round(catTotals[l]/60)) // minutes
    return { labels, data }
  }, [totals])

  return (
    <div>
      <header style={{display:'flex', alignItems:'center', justifyContent:'space-between', padding:'12px 16px'}}>
        <div style={{display:'flex', gap:10, alignItems:'center'}}>
          <div style={{width:10, height:10, background:'var(--jade)', borderRadius:999}} className="halo"></div>
          <strong>VidyaPath — Study & Distraction Tracker</strong>
        </div>
        <div style={{display:'flex', gap:8}}>
          <input className="input" style={{width:260}} placeholder="API Base (e.g., http://localhost:8000)"
            defaultValue={cfg.base} onBlur={e => { setConfig({ base: e.target.value }); setCfg(getConfig()) }} />
          <input className="input" style={{width:220}} placeholder="API Key"
            defaultValue={cfg.apiKey} onBlur={e => { setConfig({ apiKey: e.target.value }); setCfg(getConfig()) }} />
          <button className="btn" onClick={refresh}>Refresh</button>
        </div>
      </header>

      <main style={{padding: 16, display:'grid', gap:16, gridTemplateColumns:'1.2fr 1fr'}}>
        <section className="card">
          <h3 style={{marginTop:0}}>Today · {date}</h3>
          {loading ? <p>Loading…</p> : (
            totals.length ? (
              <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:16}}>
                <div className="card halo">
                  <h4 style={{marginTop:0}}>Breakdown (Pie)</h4>
                  <PieChart labels={pieData.labels} values={pieData.data} />
                </div>
                <div className="card">
                  <h4 style={{marginTop:0}}>By Label</h4>
                  <table width="100%" cellPadding="8">
                    <thead><tr><th align="left">Category</th><th align="left">Label</th><th align="right">Time</th></tr></thead>
                    <tbody>
                      {totals.map((t, i) => (
                        <tr key={i} style={{borderTop:'1px solid var(--line)'}}>
                          <td>{t.category}</td>
                          <td>{t.label}</td>
                          <td align="right">{toHMS(t.total_sec)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : <p>No data yet. Start a timer or browse with the extension.</p>
          )}
        </section>

        <aside style={{display:'grid', gap:16}}>
          <div className="card">
            <h3 style={{marginTop:0}}>Start a Timer</h3>
            <div style={{display:'grid', gap:10}}>
              <input className="input" placeholder="Label (e.g., Physics—Gravitation)"
                     value={timer.label} onChange={e => setTimer({...timer, label: e.target.value})} />
              <select className="input" value={timer.category} onChange={e => setTimer({...timer, category: e.target.value})}>
                <option value="study">study</option>
                <option value="work">work</option>
                <option value="distraction">distraction</option>
                <option value="other">other</option>
              </select>
              <input type="number" className="input" min="1" max="300" value={timer.minutes}
                     onChange={e => setTimer({...timer, minutes: Number(e.target.value)})} />
              <button className="btn btn-primary" onClick={async () => { await api.timer.start(timer); setTimer({...timer, label:''}); refresh() }}>Start</button>
            </div>
          </div>

          <div className="card">
            <RuleManager onChange={refresh} />
          </div>
        </aside>
      </main>
    </div>
  )
}
