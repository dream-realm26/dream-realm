'use client'

import { signOut } from 'next-auth/react'
import { useState } from 'react'
import type { Plan } from '@/lib/types'
import { DreamImageCreditNote } from './DreamImageCreditNote'
import { DreamImageCredits } from './DreamImageCredits'
import { EphemeralDreamImage } from './EphemeralDreamImage'

export function AccountClient({
  email,
  name,
  plan,
  effectivePlan,
  testerAccessEndsAt,
  marketingOptIn,
  hasBillingAccount,
  dreamImageCredits,
  canBuyDreamImageCredits,
  dreamImageCreditsOpen,
  freeDreamImages,
}: {
  email: string
  name: string
  plan: Plan
  effectivePlan: Plan
  testerAccessEndsAt: string | null
  marketingOptIn: boolean
  hasBillingAccount: boolean
  dreamImageCredits: number
  canBuyDreamImageCredits: boolean
  dreamImageCreditsOpen: boolean
  freeDreamImages: boolean
}) {
  const [freeDream, setFreeDream] = useState('')
  const [profileName, setProfileName] = useState(name)
  const [editing, setEditing] = useState(false)
  const [changingPassword, setChangingPassword] = useState(false)
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [message, setMessage] = useState('')
  const [offersOn, setOffersOn] = useState(marketingOptIn)
  const [offersNote, setOffersNote] = useState('')
  const [testerCode, setTesterCode] = useState('')
  const [testerNote, setTesterNote] = useState('')
  const [testerEndsAt, setTesterEndsAt] = useState(testerAccessEndsAt)

  const planLabel =
    effectivePlan === 'disciple' ? 'Disciple' : effectivePlan === 'seeker' ? 'Seeker' : 'No paid plan'
  const planCopy =
    effectivePlan === 'disciple'
      ? 'Full access to all symbols, Hebrew & Greek notes, Strong’s numbers, reflection points, and Journal research.'
      : effectivePlan === 'seeker'
        ? 'Symbols, Strong’s numbers, saved history, and Journal research.'
        : 'Redeem a tester code or choose a plan to open saved mappings and the journal.'
  const testerEndsLabel = testerEndsAt
    ? new Date(testerEndsAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
    : ''

  async function post(body: object) {
    const res = await fetch('/api/account', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    const data = await res.json()
    setMessage(data.error || (data.ok ? 'Saved.' : ''))
    return res.ok
  }

  async function manage() {
    const res = await fetch('/api/portal', { method: 'POST' })
    const data = await res.json()
    if (data.url) window.location.href = data.url
    else setMessage(data.error || 'The billing portal could not be opened just now. Please try again in a moment.')
  }

  async function exportData(format: 'docx' | 'json') {
    const res = await fetch(`/api/account?format=${format}`)
    if (format === 'json') {
      const data = await res.json()
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'dream-realm-data.json'
      a.click()
      URL.revokeObjectURL(url)
      return
    }
    const blob = await res.blob()
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'dream-realm-data.docx'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="account-main">
      <h1 className="page-heading">Account</h1>
      {message ? <p className="setup-note">{message}</p> : null}

      <div className="account-section">
        <h3>Current Plan</h3>
        <div className="plan-badge">{planLabel}</div>
        <p>{planCopy}</p>
        {plan !== 'none' && effectivePlan !== plan ? <p>Paid plan: {plan === 'seeker' ? 'Seeker' : 'Disciple'}</p> : null}
        {testerEndsLabel ? <p>Tester access, ends {testerEndsLabel}</p> : null}
        {hasBillingAccount ? (
          <button type="button" className="outline-btn" onClick={manage}>
            Manage Subscription
          </button>
        ) : null}
      </div>

      {canBuyDreamImageCredits ? (
        <div className="account-section">
          <h3>Dream Images</h3>
          <DreamImageCreditNote credits={dreamImageCredits} plan={effectivePlan} />
          <DreamImageCredits
            credits={dreamImageCredits}
            canBuy
            creditsOpen={dreamImageCreditsOpen}
            showBalance={false}
          />
          {freeDreamImages ? (
            <>
              <label htmlFor="free-dream-image">Dream</label>
              <textarea id="free-dream-image" value={freeDream} onChange={(e) => setFreeDream(e.target.value)} />
              <EphemeralDreamImage
                dream={freeDream}
                endpoint="/api/dream-image"
                creditsOpen={dreamImageCreditsOpen}
                showBuy={false}
                initialCredits={dreamImageCredits}
              />
            </>
          ) : null}
        </div>
      ) : null}

      <div className="account-section">
        <h3>Have a tester code?</h3>
        {testerEndsAt ? (
          <p>Tester access is on{testerEndsLabel ? `, and ends ${testerEndsLabel}` : ''}.</p>
        ) : (
          <>
            <label htmlFor="tester-code">Tester code</label>
            <input
              id="tester-code"
              value={testerCode}
              onChange={(e) => setTesterCode(e.target.value)}
              placeholder="DREAM-XXXX-XXXX"
              autoComplete="off"
            />
            <button
              type="button"
              className="outline-btn"
              onClick={async () => {
                setTesterNote('')
                const res = await fetch('/api/tester-codes/redeem', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ code: testerCode }),
                })
                const data = await res.json()
                if (!res.ok) {
                  setTesterNote(data.error || 'Could not redeem that code.')
                  return
                }
                setTesterEndsAt(data.expiresAt)
                setTesterCode('')
                setTesterNote('Tester access is on.')
                window.location.reload()
              }}
            >
              Redeem
            </button>
            {testerNote ? <p className="setup-note" role="status">{testerNote}</p> : null}
          </>
        )}
      </div>

      <div className="account-section">
        <h3>Profile</h3>
        <p>Email: {email}</p>
        {editing ? (
          <>
            <label htmlFor="profile-name">Name</label>
            <input id="profile-name" value={profileName} onChange={(e) => setProfileName(e.target.value)} />
            <button
              type="button"
              className="outline-btn"
              onClick={async () => {
                const ok = await post({ action: 'profile', name: profileName })
                if (ok) setEditing(false)
              }}
            >
              Save Profile
            </button>
          </>
        ) : (
          <>
            <p>Name: {profileName || '—'}</p>
            <button type="button" className="outline-btn" onClick={() => setEditing(true)}>
              Edit Profile
            </button>
          </>
        )}
      </div>

      <div className="account-section">
        <h3>Email offers and updates</h3>
        <label className="account-opt-in" htmlFor="marketing-opt-in">
          <input
            id="marketing-opt-in"
            type="checkbox"
            checked={offersOn}
            onChange={async (e) => {
              const next = e.target.checked
              setOffersOn(next)
              setOffersNote('')
              const res = await fetch('/api/account', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'marketing', marketingOptIn: next }),
              })
              const data = await res.json()
              if (!res.ok) {
                setOffersOn(!next)
                setOffersNote(data.error || 'Could not save that preference.')
                return
              }
              setOffersNote(next ? 'Email offers are on.' : 'Email offers are off.')
            }}
          />
          Send me occasional offers, upgrade discounts, and updates from Dream Realm
        </label>
        {offersNote ? <p className="setup-note">{offersNote}</p> : null}
      </div>

      <div className="account-section">
        <h3>Password & Security</h3>
        {changingPassword ? (
          <>
            <label htmlFor="current-password">Current password</label>
            <input id="current-password" type="password" autoComplete="current-password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} />
            <label htmlFor="new-password">New password</label>
            <input id="new-password" type="password" autoComplete="new-password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
            <button
              type="button"
              className="outline-btn"
              onClick={async () => {
                const ok = await post({ action: 'password', currentPassword, newPassword })
                if (ok) {
                  setChangingPassword(false)
                  setCurrentPassword('')
                  setNewPassword('')
                }
              }}
            >
              Save Password
            </button>
          </>
        ) : (
          <button type="button" className="outline-btn" onClick={() => setChangingPassword(true)}>
            Change Password
          </button>
        )}
      </div>

      <div className="account-section">
        <h3>Data</h3>
        <p>Download a copy of your saved dreams and journal entries.</p>
        <button type="button" className="outline-btn" onClick={() => void exportData('docx')}>
          Export My Data
        </button>
        <button type="button" className="entry-link" style={{ background: 'none', border: 'none', padding: 0, marginLeft: '0.8rem' }} onClick={() => void exportData('json')}>
          Download JSON instead
        </button>
      </div>

      <div className="account-section">
        <h3>Account Actions</h3>
        <div className="account-action-row">
        <button type="button" className="outline-btn danger" onClick={() => signOut({ callbackUrl: '/' })}>
          Sign Out
        </button>
        <button
          type="button"
          className="outline-btn danger"
          onClick={async () => {
            if (!confirm('Delete this account and its saved dreams?')) return
            const ok = await post({ action: 'delete' })
            if (ok) await signOut({ callbackUrl: '/' })
          }}
        >
          Delete Account
        </button>
        </div>
      </div>
    </div>
  )
}
