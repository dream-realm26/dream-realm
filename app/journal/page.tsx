import { JournalClient } from '@/components/owner/JournalClient'
import { MemberSidebar } from '@/components/owner/SiteChrome'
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
    <div className="sidebar-shell">
      <MemberSidebar active="/journal" />
      <main className="sidebar-main">
        <JournalClient
          plan={plan}
          initialEntries={journal}
          dreams={dreams}
          patterns={plan === 'disciple' ? recurringPatterns(dreams, journal) : []}
        />
      </main>
    </div>
  )
}
