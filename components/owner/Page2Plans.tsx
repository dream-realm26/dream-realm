'use client'

import Link from 'next/link'
import { useState } from 'react'
import { useRouter } from 'next/navigation'

type BillingInterval = 'month' | 'year'

export function Page2Plans({ paymentsReady }: { paymentsReady: boolean }) {
  const router = useRouter()
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState<string | null>(null)
  const [billingInterval, setBillingInterval] = useState<BillingInterval>('month')

  async function goPaid(kind: 'seeker' | 'disciple' | 'one-time') {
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
        body: JSON.stringify(kind === 'one-time' ? { kind } : { kind, interval: billingInterval }),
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
      setMessage(data.error || 'Checkout could not be started just now. Please try again in a moment.')
    } catch {
      setMessage('Checkout could not be started just now. Please try again in a moment.')
    } finally {
      setBusy(null)
    }
  }

  const yearly = billingInterval === 'year'

  return (
    <>
      {message ? <p className="setup-note">{message}</p> : null}

      <p className="legal-agree">
        By choosing a plan or the one-time report, you agree to the{' '}
        <Link href="/terms">Terms of Service</Link> and{' '}
        <Link href="/privacy">Privacy Policy</Link>.
      </p>

      <div className="billing-toggle-wrap">
        <div className="billing-toggle" role="group" aria-label="Billing interval">
          <button
            type="button"
            className={billingInterval === 'month' ? 'active' : undefined}
            aria-pressed={billingInterval === 'month'}
            onClick={() => setBillingInterval('month')}
          >
            Monthly
          </button>
          <button
            type="button"
            className={billingInterval === 'year' ? 'active' : undefined}
            aria-pressed={billingInterval === 'year'}
            onClick={() => setBillingInterval('year')}
          >
            Yearly
            <span className="save-badge">2 months free</span>
          </button>
        </div>
        {yearly ? (
          <p className="billing-yearly-note">Pay yearly, get 2 months free. Seeker $160/year · Disciple $290/year</p>
        ) : (
          <p className="billing-yearly-note">Pay yearly, get 2 months free.</p>
        )}
      </div>

      <section className="plans">
        <div className="plan">
          <h3>Free Interpretation</h3>
          <p>Begin your journey with a free, Scripture-based dream interpretation.</p>
          <button id="btn-free" onClick={() => router.push('/free')}>
            Start Free
          </button>
        </div>
        <div className="plan">
          <h3>Seeker Access</h3>
          <p>Explore symbols, numbers, and biblical meanings to deepen your understanding.</p>
          <button disabled={busy !== null} id="btn-seeker" onClick={() => goPaid('seeker')}>
            {yearly ? 'Yearly - $160' : 'Choose Seeker'}
          </button>
        </div>
        <div className="plan">
          <h3>Disciple Report</h3>
          <p>Receive a comprehensive report with Hebrew & Greek insights and biblical reflection.</p>
          <button disabled={busy !== null} id="btn-disciple" onClick={() => goPaid('disciple')}>
            {yearly ? 'Yearly - $290' : 'Choose Disciple'}
          </button>
        </div>
        <div className="plan">
          <h3>One-Time Disciple Report</h3>
          <p>$20.00 — Full Hebrew & Greek insights for a single dream. Not saved to an account.</p>
          <button disabled={busy !== null} id="btn-onetime" onClick={() => goPaid('one-time')}>
            Get One-Time Report
          </button>
        </div>
      </section>
    </>
  )
}
