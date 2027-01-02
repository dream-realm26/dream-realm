'use client'

import { useState } from 'react'

export function AdminSettingsForm({ capUsd, dbPlan }: { capUsd: number; dbPlan: string }) {
  const [cap, setCap] = useState(String(capUsd))
  const [plan, setPlan] = useState(dbPlan === 'pro' ? 'pro' : 'free')
  const [message, setMessage] = useState('')

  async function save() {
    setMessage('')
    const res = await fetch('/api/owner/admin-settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ aiMonthlyCapUsd: Number(cap), dbPlan: plan }),
    })
    const data = await res.json()
    setMessage(res.ok ? 'Saved.' : data.error || 'Could not save.')
  }

  return (
    <div className="admin-settings">
      <label htmlFor="ai-cap">Monthly AI cap, dollars</label>
      <input id="ai-cap" value={cap} onChange={(e) => setCap(e.target.value)} inputMode="decimal" />
      <label htmlFor="db-plan">Database plan</label>
      <select id="db-plan" value={plan} onChange={(e) => setPlan(e.target.value)}>
        <option value="free">Supabase Free, 500 MB</option>
        <option value="pro">Supabase Pro, 8 GB</option>
      </select>
      <button type="button" className="outline-btn" onClick={() => void save()}>Save limits</button>
      {message ? <p className="setup-note" role="status">{message}</p> : null}
    </div>
  )
}
