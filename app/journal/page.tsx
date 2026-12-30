import { JournalClient } from '@/components/owner/JournalClient'
import { MemberShell } from '@/components/owner/MemberShell'
import { recurringPatterns } from '@/lib/format'
import { requireMember } from '@/lib/require-member'
import { pathWithQuery } from '@/lib/safe-next'
import { listDreams, listJournal } from '@/lib/store'


export const dynamic = 'force-dynamic'
export default async function JournalPage({
  searchParams,
}: {
  searchParams?: Record<string, string | string[] | undefined>
}) {
  const user = await requireMember(pathWithQuery('/journal', searchParams))
  const [dreams, journal] = await Promise.all([listDreams(user.id), listJournal(user.id)])
  const plan = user.plan === 'disciple' ? 'disciple' : 'seeker'

  return (
    <MemberShell active="/journal">
      <JournalClient
        plan={plan}
        initialEntries={journal}
        dreams={dreams}
        patterns={plan === 'disciple' ? recurringPatterns(dreams, journal) : []}
      />
    </MemberShell>
  )
}
