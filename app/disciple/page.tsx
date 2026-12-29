import Link from 'next/link'
import { redirect } from 'next/navigation'
import { DreamForm } from '@/components/owner/DreamForm'
import { OwnerFooter, OwnerHeader } from '@/components/owner/SiteChrome'
import { getCurrentUser } from '@/lib/session'


export const dynamic = 'force-dynamic'
export default async function DisciplePage() {
  const user = await getCurrentUser()
  if (!user) redirect('/sign-in?next=/disciple')

  return (
    <div className="owner-page">
      <OwnerHeader />
      <div className="owner-container wide">
        <h1 className="page-title">Disciple Account</h1>
        <div className="price">$29 / month</div>
        <p className="lead">Full access to all research — every symbol, all biblical meanings, Hebrew & Greek word studies, and reflection points. Saved to your account.</p>
        <p className="legal-agree">
          Paid access is subject to the{' '}
          <Link href="/terms" className="list-link">Terms of Service</Link> and{' '}
          <Link href="/privacy" className="list-link">Privacy Policy</Link>.
        </p>
        <div className="input-disclaimer">
          <strong>A word before you continue</strong>
          Keep praying over your dream as you study what is presented. Dream Realm supplies biblical references, original-language insights, and AI-assisted interpretations for your reflection. It does not give personal advice or tell you what to do. Test every result against Scripture and seek the Holy Spirit, your pastor, and trusted advisors as you weigh any next steps.
        </div>
        {user.plan !== 'disciple' ? (
          <p className="setup-note">The Disciple Account is available after the monthly subscription is active.</p>
        ) : null}
        <DreamForm
          tier="disciple"
          formClass="disciple-form"
          checkboxLabel="I understand this provides full research for study and reflection only, not advice, and I will test everything against Scripture."
          buttonLabel="Generate Disciple Report"
        />
      </div>
      <OwnerFooter />
    </div>
  )
}
