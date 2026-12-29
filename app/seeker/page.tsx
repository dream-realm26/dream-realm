import Link from 'next/link'
import { redirect } from 'next/navigation'
import { DreamForm } from '@/components/owner/DreamForm'
import { OwnerFooter, OwnerHeader } from '@/components/owner/SiteChrome'
import { getCurrentUser } from '@/lib/session'


export const dynamic = 'force-dynamic'
export default async function SeekerPage() {
  const user = await getCurrentUser()
  if (!user) redirect('/sign-in?next=/seeker')

  return (
    <div className="owner-page">
      <OwnerHeader />
      <div className="owner-container seeker">
        <h1 className="page-title">Seeker Access</h1>
        <div className="price">$16 / month</div>
        <p className="lead">Deeper look at symbols with Strong’s numbers and multiple biblical possibilities. Saved to your account.</p>
        <p className="legal-agree">
          Paid access is subject to the{' '}
          <Link href="/terms" className="list-link">Terms of Service</Link> and{' '}
          <Link href="/privacy" className="list-link">Privacy Policy</Link>.
        </p>
        <div className="input-disclaimer">
          <strong>Please note</strong>
          Stay in prayer as you review what is shared here. Dream Realm supplies biblical references and AI-supported interpretations so you can study your dreams in the light of Scripture. It does not give personal advice. Weigh every result against God’s Word and seek the Holy Spirit, your pastor, and trusted advisors before any decision.
        </div>
        {user.plan !== 'seeker' && user.plan !== 'disciple' ? (
          <p className="setup-note">Seeker Access is available after the monthly subscription is active.</p>
        ) : null}
        <DreamForm
          tier="seeker"
          formClass="seeker-form"
          checkboxLabel="I understand this is for study and reflection only, not advice, and I will test everything against Scripture."
          buttonLabel="Interpret as Seeker"
        />
      </div>
      <OwnerFooter />
    </div>
  )
}
