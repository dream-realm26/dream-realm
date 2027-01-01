import { JournalClient } from '@/components/owner/JournalClient'
import { MemberShell } from '@/components/owner/MemberShell'
import { pageMetadata } from '@/lib/page-metadata'
import type { SearchParamsInput } from '@/lib/page-props'
import { requireMember } from '@/lib/require-member'
import { pathWithQuery } from '@/lib/safe-next'
import { listJournal } from '@/lib/store'

export const metadata = pageMetadata('Journal', 'Private journal entries for reflections on your dreams.')

export const dynamic = 'force-dynamic'

export default async function JournalPage({
  searchParams,
}: {
  searchParams?: SearchParamsInput
}) {
  const resolved = await searchParams
  const user = await requireMember(pathWithQuery('/journal', resolved))
  const journal = await listJournal(user.id)
  const plan = user.effectivePlan === 'disciple' ? 'disciple' : 'seeker'
  const openEntry = typeof resolved?.entry === 'string' ? resolved.entry : ''

  return (
    <MemberShell active="/journal">
      <JournalClient plan={plan} initialEntries={journal} initialOpenId={openEntry} />
    </MemberShell>
  )
}
