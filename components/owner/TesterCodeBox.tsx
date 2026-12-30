'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { signInHref, signUpHref } from '@/lib/safe-next'

export function TesterCodeBox({
  signedIn,
  testerActive,
}: {
  signedIn: boolean
  testerActive: boolean
}) {
  const router = useRouter()
  const [code, setCode] = useState('')
  const [note, setNote] = useState('')

  async function redeem() {
    setNote('')
    const res = await fetch('/api/tester-codes/redeem', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code }),
    })
    const data = await res.json()
    if (!res.ok) {
      setNote(data.error || 'Could not redeem that code.')
      return
    }
    router.push('/dashboard')
  }

  return (
    <section className="account-section tester-code-box" aria-labelledby="tester-code-heading">
      <h3 id="tester-code-heading">Have a tester code?</h3>
      {testerActive ? (
        <p>
          Tester access is on. <Link href="/dashboard" className="list-link">Go to your dashboard</Link>
        </p>
      ) : signedIn ? (
        <>
          <label htmlFor="page2-tester-code">Tester code</label>
          <input
            id="page2-tester-code"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="DREAM-XXXX-XXXX"
            autoComplete="off"
          />
          <button type="button" className="outline-btn" onClick={redeem}>
            Redeem
          </button>
          {note ? <p className="setup-note">{note}</p> : null}
        </>
      ) : (
        <p>
          <Link href={signUpHref('/page2')} className="list-link">Sign up</Link>
          {' or '}
          <Link href={signInHref('/page2')} className="list-link">sign in</Link>
          {' to redeem a tester code.'}
        </p>
      )}
    </section>
  )
}
