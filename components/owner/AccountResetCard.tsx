'use client'

import { useEffect, useMemo, useState } from 'react'

type ResetCounts = {
  dreams: number
  journalEntries: number
  shareLinks: number
  dreamImages: number
  dreamImagePurchases: number
  oneTimePasses: number
  emailImageCredits: number
  sharedDreams: number
  testerAccess: number
}

type Member = {
  id: string
  email: string
  plan: string
  createdAt: string
}

type Preview = {
  member: Member
  counts: ResetCounts
  paidSubscription: boolean
}

type Audit = {
  id: string
  createdAt: string
  actorEmail: string
  targetUserId: string
  counts: ResetCounts
}

function planLabel(plan: string): string {
  if (plan === 'seeker') return 'Seeker'
  if (plan === 'disciple') return 'Disciple'
  return 'Free'
}

function signupDate(value: string): string {
  return value.slice(0, 10)
}

export function AccountResetCard() {
  const [members, setMembers] = useState<Member[]>([])
  const [recent, setRecent] = useState<Audit[]>([])
  const [query, setQuery] = useState('')
  const [preview, setPreview] = useState<Preview | null>(null)
  const [confirmation, setConfirmation] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [summary, setSummary] = useState<ResetCounts | null>(null)

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase()
    if (!needle) return members
    return members.filter((member) => member.email.includes(needle))
  }, [members, query])

  const ready = Boolean(preview && confirmation === preview.member.email)

  async function loadCard() {
    const res = await fetch('/api/owner/account-reset')
    const data = await res.json()
    if (!res.ok) {
      setError(data.error || 'The member list could not be loaded.')
      return
    }
    setMembers(data.members || [])
    setRecent(data.recent || [])
  }

  useEffect(() => {
    void loadCard()
  }, [])

  async function chooseMember(member: Member) {
    setError('')
    setSummary(null)
    setConfirmation('')
    const res = await fetch(`/api/owner/account-reset?userId=${encodeURIComponent(member.id)}`)
    const data = await res.json()
    if (!res.ok) {
      setPreview(null)
      setError(data.error || 'That account was not found.')
      return
    }
    setPreview(data)
  }

  async function searchEmail() {
    const email = query.trim().toLowerCase()
    if (!email) return
    const match = members.find((member) => member.email === email)
    if (match) {
      await chooseMember(match)
      return
    }
    setPreview(null)
    setError('That account was not found.')
  }

  async function resetAccount() {
    if (!preview || !ready || busy) return
    setBusy(true)
    setError('')
    setSummary(null)
    const res = await fetch('/api/owner/account-reset', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: preview.member.id, confirmationEmail: confirmation }),
    })
    const data = await res.json()
    setBusy(false)
    if (!res.ok) {
      setError(data.error || 'The account data could not be reset.')
      return
    }
    setSummary(data.counts)
    setRecent(data.recent || [])
    setPreview(null)
    setConfirmation('')
    await loadCard()
  }

  return (
    <section className="admin-card admin-reset-card" aria-labelledby="account-reset-heading">
      <h2 id="account-reset-heading">Reset a member&apos;s account</h2>
      <p>Search by email, or pick a member. The reset applies only to the chosen account.</p>
      <label htmlFor="account-reset-search">Member email</label>
      <div className="admin-reset-search">
        <input
          id="account-reset-search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          autoComplete="off"
        />
        <button type="button" className="outline-btn" onClick={() => void searchEmail()}>Find</button>
      </div>
      <ul className="admin-reset-members">
        {filtered.map((member) => (
          <li key={member.id}>
            <button type="button" className="admin-reset-member" onClick={() => void chooseMember(member)}>
              <span>{member.email}</span>
              <span>{planLabel(member.plan)}</span>
              <span>{signupDate(member.createdAt)}</span>
            </button>
          </li>
        ))}
      </ul>

      {preview ? (
        <div className="admin-reset-preview">
          <p>Target account: {preview.member.email}</p>
          <p>Plan: {planLabel(preview.member.plan)}</p>
          <p>Rows that will be deleted:</p>
          <ul>
            <li>Dreams and Dream Mappings: {preview.counts.dreams}</li>
            <li>Journal entries: {preview.counts.journalEntries}</li>
            <li>Share links: {preview.counts.shareLinks}</li>
            <li>Saved Dream Images: {preview.counts.dreamImages}</li>
            <li>Dream Image purchases: {preview.counts.dreamImagePurchases}</li>
            <li>One-time passes: {preview.counts.oneTimePasses}</li>
            <li>Email image credits: {preview.counts.emailImageCredits}</li>
            <li>Shared Dreams submissions: {preview.counts.sharedDreams}</li>
            <li>Tester access rows: {preview.counts.testerAccess}</li>
          </ul>
          <p>Kept: the account, email, name, sign-in credentials, owner access, synonym overrides, new-words review, tester codes, admin settings, site logs, and Shared Dreams stories from other members.</p>
          <p>The plan is set back to Free.</p>
          {preview.paidSubscription ? (
            <p className="admin-reset-warning">
              <strong>This cancels their subscription immediately. No refund is issued automatically; refund in Stripe if needed.</strong>
            </p>
          ) : null}
          <label htmlFor="account-reset-confirm">Type {preview.member.email} to enable the button</label>
          <input
            id="account-reset-confirm"
            value={confirmation}
            onChange={(event) => setConfirmation(event.target.value)}
            autoComplete="off"
          />
          <button type="button" className="gold-btn" disabled={!ready || busy} onClick={() => void resetAccount()}>
            {busy ? 'Resetting…' : 'Reset this account'}
          </button>
        </div>
      ) : null}

      {error ? <p className="admin-reset-error" role="alert">{error}</p> : null}
      {summary ? (
        <div role="status">
          <p>Account data reset. The plan is Free, and sign-in is unchanged.</p>
          <ul>
            <li>Dreams and Dream Mappings: {summary.dreams}</li>
            <li>Journal entries: {summary.journalEntries}</li>
            <li>Share links: {summary.shareLinks}</li>
            <li>Saved Dream Images: {summary.dreamImages}</li>
            <li>Dream Image purchases: {summary.dreamImagePurchases}</li>
            <li>One-time passes: {summary.oneTimePasses}</li>
            <li>Email image credits: {summary.emailImageCredits}</li>
            <li>Shared Dreams submissions: {summary.sharedDreams}</li>
            <li>Tester access rows: {summary.testerAccess}</li>
          </ul>
        </div>
      ) : null}

      <h3>Last 10 resets</h3>
      {recent.length ? (
        <ul className="admin-reset-audit">
          {recent.map((item) => (
            <li key={item.id}>
              {item.createdAt.slice(0, 19).replace('T', ' ')} · {item.actorEmail} reset {item.targetUserId} · dreams {item.counts.dreams}, journal {item.counts.journalEntries}
            </li>
          ))}
        </ul>
      ) : <p>No resets yet.</p>}
    </section>
  )
}
