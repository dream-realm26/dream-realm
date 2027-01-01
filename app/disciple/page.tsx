import Link from 'next/link'
import { redirect } from 'next/navigation'
import { DreamForm } from '@/components/owner/DreamForm'
import { MemberShell } from '@/components/owner/MemberShell'
import { pageMetadata } from '@/lib/page-metadata'
import type { SearchParamsInput } from '@/lib/page-props'
import { pathWithQuery, signInHref } from '@/lib/safe-next'
import { getCurrentUser } from '@/lib/session'

export const metadata = pageMetadata('New Dream Mapping', 'Start a Disciple Dream Mapping.')

export const dynamic = 'force-dynamic'
export default async function DisciplePage({
  searchParams,
}: {
  searchParams?: SearchParamsInput
}) {
  const user = await getCurrentUser()
  if (!user) redirect(signInHref(pathWithQuery('/disciple', await searchParams)))
  if (user.effectivePlan !== 'disciple') redirect('/page2?upgrade=disciple')

  return (
    <MemberShell active="/disciple">
      <h1 className="page-heading">New Dream Mapping</h1>
      <p className="reading-back-links">
        <Link href="/dashboard" className="list-link">Dashboard</Link>
        {' · '}
        <Link href="/dream-mapping" className="list-link">Dream Mapping</Link>
      </p>
      <DreamForm
        tier="disciple"
        formClass="disciple-form"
        buttonLabel="Generate Disciple Report"
      />
    </MemberShell>
  )
}
