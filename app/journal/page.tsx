import { JournalClient } from '@/components/owner/JournalClient'
import { MemberSidebar } from '@/components/owner/SiteChrome'
import { recurringPatterns } from '@/lib/format'
import { requireMember } from '@/lib/require-member'
import { listDreams, listJournal } from '@/lib/store'


export const dynamic = 'force-dynamic'
export default async function JournalPage() {
  const user = await requireMember()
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
