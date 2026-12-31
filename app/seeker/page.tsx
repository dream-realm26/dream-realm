import Link from 'next/link'
import { redirect } from 'next/navigation'
import { DreamForm } from '@/components/owner/DreamForm'
import { OwnerHeader } from '@/components/owner/OwnerHeader'
import { OwnerFooter } from '@/components/owner/SiteChrome'
import { pathWithQuery, signInHref } from '@/lib/safe-next'
import { getCurrentUser } from '@/lib/session'


export const dynamic = 'force-dynamic'
export default async function SeekerPage({
  searchParams,
}: {
  searchParams?: Record<string, string | string[] | undefined>
}) {
  const user = await getCurrentUser()
  if (!user) redirect(signInHref(pathWithQuery('/seeker', searchParams)))
  if (user.effectivePlan !== 'seeker' && user.effectivePlan !== 'disciple') redirect('/page2?upgrade=seeker')

  return (
    <div className="owner-page">
      <OwnerHeader />
      <div className="owner-container seeker">
        <h1 className="page-title">Seeker Access</h1>
        <p className="reading-back-links">
          <Link href="/dashboard" className="list-link">Dashboard</Link>
          {' · '}
          <Link href="/readings" className="list-link">Dream Mapping</Link>
        </p>
        <p className="legal-agree">
          Paid access is subject to the{' '}
          <Link href="/terms" className="list-link">Terms of Service</Link> and{' '}
          <Link href="/privacy" className="list-link">Privacy Policy</Link>.
        </p>
        <DreamForm
          tier="seeker"
          formClass="seeker-form"
          buttonLabel="Map as Seeker"
        />
      </div>
      <OwnerFooter />
    </div>
  )
}
