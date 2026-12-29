'use client'

import { signOut } from 'next-auth/react'
import { useState } from 'react'
import type { Plan } from '@/lib/types'

export function AccountClient({
  email,
  name,
  plan,
}: {
  email: string
  name: string
  plan: Plan
}) {
  const [profileName, setProfileName] = useState(name)
  const [editing, setEditing] = useState(false)
  const [changingPassword, setChangingPassword] = useState(false)
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [message, setMessage] = useState('')

  const planLabel =
    plan === 'disciple' ? 'Disciple — $29/month' : plan === 'seeker' ? 'Seeker — $16/month' : 'No paid plan'
  const planCopy =
    plan === 'disciple'
      ? 'Full access to all symbols, Hebrew & Greek notes, Strong’s numbers, reflection points, Journal research, and Dream Image (10/month).'
      : 'Symbols, Strong’s numbers, saved history, and Journal research.'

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
    else setMessage(data.error || 'Payments are not set up yet.')
  }

  async function exportData() {
    const res = await fetch('/api/account')
    const data = await res.json()
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'dream-realm-data.json'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="account-main">
      <h2 className="page-heading">Account</h2>
      {message ? <p className="setup-note">{message}</p> : null}

      <div className="account-section">
        <h3>Current Plan</h3>
        <div className="plan-badge">{planLabel}</div>
        <p>{planCopy}</p>
        <button type="button" className="outline-btn" onClick={manage}>
          Manage Subscription
        </button>
      </div>

      <div className="account-section">
        <h3>Profile</h3>
        <p>Email: {email}</p>
        {editing ? (
          <>
            <input value={profileName} onChange={(e) => setProfileName(e.target.value)} />
            <button type="button" className="outline-btn" onClick={() => post({ action: 'profile', name: profileName })}>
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
        <h3>Password & Security</h3>
        {changingPassword ? (
          <>
            <input type="password" placeholder="Current password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} />
            <input type="password" placeholder="New password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
            <button
              type="button"
              className="outline-btn"
              onClick={() => post({ action: 'password', currentPassword, newPassword })}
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
        <button type="button" className="outline-btn" onClick={exportData}>
          Export My Data
        </button>
      </div>

      <div className="account-section">
        <h3>Account Actions</h3>
        <button type="button" className="outline-btn danger" onClick={() => signOut({ callbackUrl: '/' })}>
          Sign Out
        </button>
        <button
          type="button"
          className="outline-btn danger"
          style={{ marginLeft: '0.5rem' }}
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
  )
}
