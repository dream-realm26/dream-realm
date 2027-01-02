'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { DreamImageCreditNote } from '@/components/owner/DreamImageCreditNote'
import { DREAM_IMAGE_CREDITS_COMING_SOON, DREAM_IMAGE_PLANS_LINE, ONE_TIME_DREAM_IMAGE_ADDON } from '@/lib/dream-image-credits'

type BillingInterval = 'month' | 'year'

export function Page2Plans({ paymentsReady, creditsOpen }: { paymentsReady: boolean; creditsOpen: boolean }) {
  const router = useRouter()
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState<string | null>(null)
  const [billingInterval, setBillingInterval] = useState<BillingInterval>('month')
  const [acked, setAcked] = useState(false)
  const [addDreamImages, setAddDreamImages] = useState(false)
  const planLocked = !acked
  const messageRef = useRef<HTMLParagraphElement>(null)

  useEffect(() => {
    if (!message) return
    messageRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }, [message])

  async function goPaid(kind: 'seeker' | 'disciple' | 'one-time') {
    setMessage('')
    if (!acked) {
      setMessage('Please read the disclaimer and check the box to continue.')
      return
    }
    if (!paymentsReady) {
      setMessage('Payments are not set up yet.')
      return
    }
    setBusy(kind)
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(kind === 'one-time' ? { kind, addDreamImages: creditsOpen && addDreamImages } : { kind, interval: billingInterval }),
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

      {planLocked ? (
        <p className="page2-disclaimer-hint page2-disclaimer-hint-above">
          Please check the disclaimer box below to continue with a plan.
        </p>
      ) : null}

      <section className="plans">
        <div className="plan">
          <h3>Free Mapping</h3>
          <p>Begin your journey with a free, Scripture-based dream mapping.</p>
          <button id="btn-free" disabled={planLocked} onClick={() => router.push('/free')}>
            Start Free
          </button>
        </div>
        <div className="plan">
          <h3>Seeker Access</h3>
          <p>Explore symbols, numbers, and biblical meanings to deepen your understanding.</p>
          <DreamImageCreditNote plan="seeker" />
          <button disabled={planLocked || busy !== null} id="btn-seeker" onClick={() => goPaid('seeker')}>
            {yearly ? 'Yearly - $160' : 'Choose Seeker'}
          </button>
        </div>
        <div className="plan">
          <h3>Disciple Report</h3>
          <p>Receive a comprehensive report with Hebrew & Greek insights and biblical reflection.</p>
          <button disabled={planLocked || busy !== null} id="btn-disciple" onClick={() => goPaid('disciple')}>
            {yearly ? 'Yearly - $290' : 'Choose Disciple'}
          </button>
        </div>
        <div className="plan">
          <h3>One-Time Disciple Report</h3>
          <p>$20.00 — Full Hebrew & Greek insights for a single dream. Not saved to an account.</p>
          <label className="account-opt-in">
            <input
              type="checkbox"
              checked={creditsOpen && addDreamImages}
              disabled={!creditsOpen}
              onChange={(e) => setAddDreamImages(e.target.checked)}
            />
            {creditsOpen ? ONE_TIME_DREAM_IMAGE_ADDON.label : `${ONE_TIME_DREAM_IMAGE_ADDON.label} — Coming soon`}
          </label>
          <button disabled={planLocked || busy !== null} id="btn-onetime" onClick={() => goPaid('one-time')}>
            Get One-Time Report
          </button>
        </div>
      </section>
      <p className="dream-image-plans-line">{DREAM_IMAGE_PLANS_LINE}</p>

      {message ? <p className="setup-note page2-plan-message" role="status" ref={messageRef}>{message}</p> : null}

      <div className="page2-disclaimer">
        <div className="input-disclaimer">
          <strong>Disclaimer</strong>
          Before acting on anything you find here, stay in ongoing prayer about your dream. This site offers biblical references and AI-assisted mappings to support your reflection and study of dreams through Scripture. Use spiritual discernment in every case—compare all results with God’s Word, and seek the guidance of the Holy Spirit, your pastor, and trusted spiritual advisors before taking any next steps.
        </div>
        <div className="input-ack">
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
        {planLocked ? (
          <p className="page2-disclaimer-hint">Please check the disclaimer box to continue with a plan.</p>
        ) : null}
      </div>
    </>
  )
}
