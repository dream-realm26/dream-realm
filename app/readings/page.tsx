import { MemberShell } from '@/components/owner/MemberShell'
import { ReadingsClient } from '@/components/owner/ReadingsClient'
import { requireMember } from '@/lib/require-member'
import { pathWithQuery } from '@/lib/safe-next'
import { listDreams } from '@/lib/store'

export const dynamic = 'force-dynamic'

export default async function ReadingsPage({
  searchParams,
}: {
  searchParams?: Record<string, string | string[] | undefined>
}) {
  const user = await requireMember(pathWithQuery('/readings', searchParams))
  const dreams = await listDreams(user.id)
  const plan = user.effectivePlan === 'disciple' ? 'disciple' : 'seeker'

  return (
    <MemberShell active="/readings">
      <ReadingsClient plan={plan} dreams={dreams} />
    </MemberShell>
  )
}
