'use client'

import Link from 'next/link'
import { signIn } from 'next-auth/react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useState } from 'react'
import { safeNextPath, signUpHref } from '@/lib/safe-next'

export function SignInForm() {
  const router = useRouter()
  const params = useSearchParams()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const resetDone = params.get('reset') === '1'

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    const result = await signIn('credentials', { email, password, redirect: false })
    if (result?.error) {
      setError(result.error === 'Sign-in is not set up yet.' ? result.error : 'Email or password is not correct.')
      return
    }
    router.push(safeNextPath(params.get('next')))
  }

  return (
    <form className="auth-box" onSubmit={onSubmit}>
      <h1>Sign In</h1>
      <label htmlFor="email">Email</label>
      <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
      <label htmlFor="password">Password</label>
      <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
      <p className="lead" style={{ marginTop: '-0.3rem', marginBottom: '0.9rem' }}>
        <Link href="/forgot-password" className="list-link">Forgot password?</Link>
      </p>
      {resetDone ? <p className="lead">Your password was updated. Please sign in.</p> : null}
      {error ? <p className="form-error">{error}</p> : null}
      <button className="gold-btn" type="submit">Sign In</button>
      <p className="lead" style={{ marginTop: '1rem' }}>
        Need an account? <Link href={signUpHref(params.get('next'))} className="list-link">Sign up</Link>
      </p>
    </form>
  )
}
