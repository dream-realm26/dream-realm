import Link from 'next/link'
import { MemberShell } from '@/components/owner/MemberShell'
import { formatDay } from '@/lib/format'
import { requireMember } from '@/lib/require-member'
import { pathWithQuery } from '@/lib/safe-next'
import { appearanceCountLabel, buildScriptureIndex } from '@/lib/scripture-history'
import { listDreams, listJournal } from '@/lib/store'

export const dynamic = 'force-dynamic'
export default async function ScripturePage({
  searchParams,
}: {
  searchParams?: Record<string, string | string[] | undefined>
}) {
  const user = await requireMember(pathWithQuery('/scripture', searchParams))
  const [dreams, journal] = await Promise.all([listDreams(user.id), listJournal(user.id)])
  const items = buildScriptureIndex(dreams, journal)

  return (
    <MemberShell active="/scripture">
        <h2 className="page-heading">Scripture Index</h2>
        <p className="sub">Scriptures referenced across your saved mappings and journal entries.</p>
        {items.map((item) => (
          <div className="entry" key={item.key}>
            <div className="entry-title">{item.reference}</div>
            <p className="entry-preview">{item.quote}</p>
            <p className="scripture-count">{appearanceCountLabel(item.appearances.length)}</p>
            <ul className="scripture-appearances">
              {item.appearances.map((appearance) => (
                <li key={`${appearance.kind}-${appearance.id}`}>
                  <Link href={appearance.href} className="entry-link">
                    {appearance.kind === 'journal' ? 'Journal' : 'Mapping'}: {appearance.title} · {formatDay(appearance.date)} →
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
        {items.length === 0 ? <p className="sub">No scripture references saved yet.</p> : null}
    </MemberShell>
  )
}
