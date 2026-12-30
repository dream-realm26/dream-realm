'use client'

import { useState } from 'react'
import type { TesterCodeRecord, TesterRedemptionRecord } from '@/lib/tester'

type CodeRow = TesterCodeRecord & { redemptions: TesterRedemptionRecord[] }

function localDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })
}

export function TesterCodesClient({ initialCodes }: { initialCodes: CodeRow[] }) {
  const [codes, setCodes] = useState(initialCodes)
  const [label, setLabel] = useState('')
  const [maxRedemptions, setMaxRedemptions] = useState('1')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  async function refresh() {
    const res = await fetch('/api/owner/tester-codes')
    const data = await res.json()
    if (res.ok) setCodes(data.codes)
  }

  async function createCode() {
    setBusy(true)
    setMessage('')
    const res = await fetch('/api/owner/tester-codes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ label, maxRedemptions: Number(maxRedemptions) }),
    })
    const data = await res.json()
    setBusy(false)
    if (!res.ok) {
      setMessage(data.error || 'Could not create a code.')
      return
    }
    setLabel('')
    setMaxRedemptions('1')
    setMessage(`Created ${data.code.code}`)
    await refresh()
  }

  async function revoke(id: string) {
    if (!confirm('Revoke this code and end tester access for anyone who redeemed it?')) return
    setMessage('')
    const res = await fetch('/api/owner/tester-codes', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    })
    const data = await res.json()
    if (!res.ok) {
      setMessage(data.error || 'Could not revoke that code.')
      return
    }
    await refresh()
  }

  return (
    <>
      <div className="account-section">
        <h3>Create a code</h3>
        <label htmlFor="tester-label">Label or note (optional)</label>
        <input
          id="tester-label"
          value={label}
          maxLength={80}
          onChange={(e) => setLabel(e.target.value)}
          placeholder="Tester name"
        />
        <label htmlFor="tester-max">Maximum redemptions</label>
        <input
          id="tester-max"
          type="number"
          min={1}
          max={500}
          value={maxRedemptions}
          onChange={(e) => setMaxRedemptions(e.target.value)}
        />
        <p className="marketing-export-actions">
          <button type="button" className="gold-btn" onClick={() => void createCode()} disabled={busy}>
            Create code
          </button>
        </p>
        {message ? <p className="setup-note">{message}</p> : null}
      </div>

      {codes.length === 0 ? <p className="lead">No tester codes yet.</p> : null}
      {codes.map((code) => (
        <article className="account-section" key={code.id}>
          <h3>{code.code}</h3>
          <p>{code.label || 'No label'}</p>
          <p>
            {code.redemptions.length} of {code.maxRedemptions} redeemed
            {code.revoked ? ' · Revoked' : ''}
          </p>
          {code.redemptions.length > 0 ? (
            <ul>
              {code.redemptions.map((redemption) => (
                <li key={redemption.id}>
                  {redemption.email} · ends {localDate(redemption.expiresAt)}
                </li>
              ))}
            </ul>
          ) : (
            <p>No redemptions yet.</p>
          )}
          {!code.revoked ? (
            <button type="button" className="outline-btn" onClick={() => void revoke(code.id)}>
              Revoke
            </button>
          ) : null}
        </article>
      ))}
    </>
  )
}
