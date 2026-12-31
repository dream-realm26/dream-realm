import { cookies } from 'next/headers'
import Link from 'next/link'
import { DreamForm } from '@/components/owner/DreamForm'
import { OwnerHeader } from '@/components/owner/OwnerHeader'
import { OwnerFooter } from '@/components/owner/SiteChrome'
import { getOneTimePassBySession } from '@/lib/store'
import { hasStripe } from '@/lib/stripe'

export const dynamic = 'force-dynamic'

export default async function OneTimePage() {
  const sessionId = cookies().get('dream_realm_onetime')?.value
  const pass = sessionId ? await getOneTimePassBySession(sessionId) : null
  const paid = Boolean(pass && !pass.used)

  return (
    <div className="owner-page">
      <OwnerHeader />
      <div className="owner-container wide">
        <h1 className="page-title">One-Time Disciple Report</h1>
        <div className="price">$20</div>
        <p className="lead">Full Disciple-level research for a single dream. All symbols, all biblical meanings, Hebrew & Greek studies, and reflection points. Not saved to an account.</p>
        <p className="legal-agree">
          By purchasing this report you agree to the{' '}
          <Link href="/terms" className="list-link">Terms of Service</Link> and{' '}
          <Link href="/privacy" className="list-link">Privacy Policy</Link>.
        </p>
        {!hasStripe() ? <p className="setup-note">Payments are not set up yet.</p> : null}
        {hasStripe() && !paid ? (
          <p className="setup-note">Complete the $20 payment to unlock this one-time report.</p>
        ) : null}
        <DreamForm
          tier="one-time"
          formClass="disciple-form"
          buttonLabel="Get One-Time Report — $20"
        />
      </div>
      <OwnerFooter />
    </div>
  )
}
