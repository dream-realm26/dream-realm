'use client'

import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useState } from 'react'

export function ResetPasswordForm() {
  const router = useRouter()
  const params = useSearchParams()
  const token = params.get('token') ?? ''
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    const res = await fetch('/api/auth/reset-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, password }),
    })
    const data = await res.json()
    if (!res.ok) {
      setError(data.error || 'Could not reset the password.')
      return
    }
    router.push('/sign-in?reset=1')
  }

  if (!token) {
    return (
      <div className="auth-box">
        <h1>Reset Password</h1>
        <p className="form-error">This reset link is invalid or has expired.</p>
        <p className="lead" style={{ marginTop: '1rem' }}>
          <Link href="/forgot-password" className="list-link">Request a new link</Link>
        </p>
      </div>
    )
  }

  return (
    <form className="auth-box" onSubmit={onSubmit}>
      <h1>Reset Password</h1>
      <label htmlFor="password">New password</label>
      <input
        id="password"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
        minLength={8}
      />
      {error ? <p className="form-error">{error}</p> : null}
      <button className="gold-btn" type="submit">Save Password</button>
      <p className="lead" style={{ marginTop: '1rem' }}>
        <Link href="/sign-in" className="list-link">Back to sign in</Link>
      </p>
    </form>
  )
}
