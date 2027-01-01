import { JournalClient } from '@/components/owner/JournalClient'
import { MemberShell } from '@/components/owner/MemberShell'
import { requireMember } from '@/lib/require-member'
import { pathWithQuery } from '@/lib/safe-next'
import { listJournal } from '@/lib/store'

export const dynamic = 'force-dynamic'

export default async function JournalPage({
  searchParams,
}: {
  searchParams?: Record<string, string | string[] | undefined>
}) {
  const user = await requireMember(pathWithQuery('/journal', searchParams))
  const journal = await listJournal(user.id)
  const plan = user.effectivePlan === 'disciple' ? 'disciple' : 'seeker'
  const openEntry = typeof searchParams?.entry === 'string' ? searchParams.entry : ''

  return (
    <MemberShell active="/journal">
      <JournalClient plan={plan} initialEntries={journal} initialOpenId={openEntry} />
    </MemberShell>
  )
}
