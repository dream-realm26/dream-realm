'use client'

import Link from 'next/link'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { OwnerFooter, OwnerHeader } from '@/components/owner/SiteChrome'

export default function SignUpPage() {
  const router = useRouter()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    const res = await fetch('/api/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password }),
    })
    const data = await res.json()
    if (!res.ok) {
      setError(data.error || 'Could not create the account.')
      return
    }
    const result = await signIn('credentials', { email, password, redirect: false })
    if (result?.error) {
      router.push('/sign-in')
      return
    }
    router.push('/page2')
  }

  return (
    <div className="owner-page">
      <OwnerHeader />
      <form className="auth-box" onSubmit={onSubmit}>
        <h1>Sign Up</h1>
        <label htmlFor="name">Name</label>
        <input id="name" value={name} onChange={(e) => setName(e.target.value)} />
        <label htmlFor="email">Email</label>
        <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <label htmlFor="password">Password</label>
        <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        {error ? <p className="form-error">{error}</p> : null}
        <button className="gold-btn" type="submit">Create Account</button>
        <p className="legal-agree">
          By signing up you agree to the{' '}
          <Link href="/terms">Terms of Service</Link> and{' '}
          <Link href="/privacy">Privacy Policy</Link>.
        </p>
        <p className="lead" style={{ marginTop: '1rem' }}>
          Already have an account? <Link href="/sign-in" className="list-link">Sign in</Link>
        </p>
      </form>
      <OwnerFooter />
    </div>
  )
}
