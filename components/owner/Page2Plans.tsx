'use client'

import Link from 'next/link'
import { useState } from 'react'
import { useRouter } from 'next/navigation'

export function Page2Plans({ paymentsReady }: { paymentsReady: boolean }) {
  const router = useRouter()
  const [acked, setAcked] = useState(false)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState<string | null>(null)

  async function goPaid(kind: 'seeker' | 'disciple' | 'one-time') {
    if (!acked) return
    setMessage('')
    if (!paymentsReady) {
      setMessage('Payments are not set up yet.')
      return
    }
    setBusy(kind)
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kind }),
      })
      const data = await res.json()
      if (data.url) {
        window.location.href = data.url
        return
      }
      if (data.redirect) {
        router.push(data.redirect)
        return
      }
      setMessage(data.error || 'Payments are not set up yet.')
    } catch {
      setMessage('Payments are not set up yet.')
    } finally {
      setBusy(null)
    }
  }

  return (
    <>
      <div className="ack">
        <label>
          <input
            type="checkbox"
            id="ack-check"
            checked={acked}
            onChange={(e) => setAcked(e.target.checked)}
          />
          I have read the disclaimer and agree to remain in prayer and exercise spiritual discernment.
        </label>
      </div>

      {message ? <p className="setup-note">{message}</p> : null}

      <p className="legal-agree">
        By choosing a plan or the one-time report, you agree to the{' '}
        <Link href="/terms">Terms of Service</Link> and{' '}
        <Link href="/privacy">Privacy Policy</Link>.
      </p>

      <section className="plans">
        <div className="plan">
          <h3>Free Interpretation</h3>
          <p>Begin your journey with a free, Scripture-based dream interpretation.</p>
          <button disabled={!acked} id="btn-free" onClick={() => acked && router.push('/free')}>
            Start Free
          </button>
        </div>
        <div className="plan">
          <h3>Seeker Access</h3>
          <p>Explore symbols, numbers, and biblical meanings to deepen your understanding.</p>
          <button disabled={!acked || busy !== null} id="btn-seeker" onClick={() => goPaid('seeker')}>
            Choose Seeker
          </button>
        </div>
        <div className="plan">
          <h3>Disciple Report</h3>
          <p>Receive a comprehensive report with Hebrew & Greek insights and practical application.</p>
          <button disabled={!acked || busy !== null} id="btn-disciple" onClick={() => goPaid('disciple')}>
            Choose Disciple
          </button>
        </div>
        <div className="plan">
          <h3>One-Time Disciple Report</h3>
          <p>$20.00 — Full Hebrew & Greek insights for a single dream. Not saved to an account.</p>
          <button disabled={!acked || busy !== null} id="btn-onetime" onClick={() => goPaid('one-time')}>
            Get One-Time Report
          </button>
        </div>
      </section>
    </>
  )
}
