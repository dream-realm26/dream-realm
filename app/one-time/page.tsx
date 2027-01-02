import { cookies } from 'next/headers'
import { DreamForm } from '@/components/owner/DreamForm'
import { OwnerHeader } from '@/components/owner/OwnerHeader'
import { OwnerFooter } from '@/components/owner/SiteChrome'
import { ONE_TIME_CREDITS_ACCOUNT_PROMPT } from '@/lib/dream-image-credits'
import { getOneTimePassBySession } from '@/lib/store'
import { hasStripe } from '@/lib/stripe'
import { pageMetadata } from '@/lib/page-metadata'

export const metadata = pageMetadata('One-time Dream Mapping', 'A one-time Disciple Dream Mapping.')

export const dynamic = 'force-dynamic'

export default async function OneTimePage() {
  const sessionId = (await cookies()).get('dream_realm_onetime')?.value
  const pass = sessionId ? await getOneTimePassBySession(sessionId) : null
  const paid = Boolean(pass && !pass.used)

  return (
    <div className="owner-page">
      <OwnerHeader />
      <div className="owner-container wide">
        <h1 className="visually-hidden">Dream Mapping</h1>
        <div className="price">$20</div>
        <p className="lead">Full Disciple-level research for a single dream. All symbols, all biblical meanings, Hebrew & Greek studies, and reflection points. Not saved to an account.</p>
        {!hasStripe() ? <p className="setup-note">Payments are not set up yet.</p> : null}
        {hasStripe() && !paid ? (
          <p className="setup-note">Complete the $20 payment to unlock this one-time report.</p>
        ) : null}
        {pass && pass.dreamImageCredits > 0 ? (
          <p className="setup-note">
            {ONE_TIME_CREDITS_ACCOUNT_PROMPT}{' '}
            <a href="/sign-up">Create a free account</a>
          </p>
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
