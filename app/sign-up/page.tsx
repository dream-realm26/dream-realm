'use client'

import Link from 'next/link'
import { signIn } from 'next-auth/react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Suspense, useState } from 'react'
import { OwnerFooter, OwnerHeader } from '@/components/owner/SiteChrome'
import { safeNextPath } from '@/lib/safe-next'

function SignUpForm() {
  const router = useRouter()
  const params = useSearchParams()
  const next = params.get('next')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const signInLink = next ? `/sign-in?next=${encodeURIComponent(safeNextPath(next))}` : '/sign-in'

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
      router.push(signInLink)
      return
    }
    router.push(next ? safeNextPath(next, '/page2') : '/page2')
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
        <p className="lead" style={{ marginTop: '1rem' }}>
          Already have an account? <Link href={signInLink} className="list-link">Sign in</Link>
        </p>
      </form>
      <OwnerFooter />
    </div>
  )
}

export default function SignUpPage() {
  return (
    <Suspense>
      <SignUpForm />
    </Suspense>
  )
}
