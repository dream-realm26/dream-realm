import Link from 'next/link'
import { MemberSidebar } from '@/components/owner/SiteChrome'
import { formatDate } from '@/lib/format'
import { requireMember } from '@/lib/require-member'
import { pathWithQuery } from '@/lib/safe-next'
import { listDreams } from '@/lib/store'


export const dynamic = 'force-dynamic'
export default async function InterpretationsPage({
  searchParams,
}: {
  searchParams?: Record<string, string | string[] | undefined>
}) {
  const user = await requireMember(pathWithQuery('/interpretations', searchParams))
  const dreams = await listDreams(user.id)

  return (
    <div className="sidebar-shell">
      <MemberSidebar active="/interpretations" />
      <main className="sidebar-main">
        <h2 className="page-heading">Interpretations</h2>
        <p className="sub">Saved readings for your dreams.</p>
        {dreams.map((dream) => (
          <div className="recent" key={dream.id}>
            <div>
              <div className="title">{dream.title}</div>
              <div className="date">
                {formatDate(dream.createdAt)} · {dream.tier === 'disciple' ? 'Disciple' : 'Seeker'}
              </div>
            </div>
            <Link href={`/interpretations/${dream.id}`}>View →</Link>
          </div>
        ))}
        {dreams.length === 0 ? <p className="sub">No saved interpretations yet.</p> : null}
      </main>
    </div>
  )
}
