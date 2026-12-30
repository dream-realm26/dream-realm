'use client'

import Link from 'next/link'
import { useState } from 'react'

export function ForgotPasswordForm({ available }: { available: boolean }) {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setMessage('')
    const res = await fetch('/api/auth/forgot-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    })
    const data = await res.json()
    if (!res.ok) {
      setError(data.error || 'Could not send a reset link.')
      return
    }
    setMessage(data.message || 'If an account exists for that email, we sent a reset link.')
  }

  if (!available) {
    return (
      <div className="auth-box">
        <h1>Forgot Password</h1>
        <p className="lead">Password reset is not available yet.</p>
        <p className="lead" style={{ marginTop: '1rem' }}>
          <Link href="/sign-in" className="list-link">Back to sign in</Link>
        </p>
      </div>
    )
  }

  return (
    <form className="auth-box" onSubmit={onSubmit}>
      <h1>Forgot Password</h1>
      <p className="lead">Enter your account email and we will send a reset link if an account exists.</p>
      <label htmlFor="email">Email</label>
      <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
      {error ? <p className="form-error">{error}</p> : null}
      {message ? <p className="lead">{message}</p> : null}
      <button className="gold-btn" type="submit">Send Reset Link</button>
      <p className="lead" style={{ marginTop: '1rem' }}>
        <Link href="/sign-in" className="list-link">Back to sign in</Link>
      </p>
    </form>
  )
}
