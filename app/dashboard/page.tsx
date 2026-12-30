import Link from 'next/link'
import { MemberShell } from '@/components/owner/MemberShell'
import { formatDay, recurringPatterns, verseOfTheDay } from '@/lib/format'
import { requireMember } from '@/lib/require-member'
import { pathWithQuery } from '@/lib/safe-next'
import { listDreams, listJournal } from '@/lib/store'
import { interpretationPath } from '@/lib/tester'
import type { DiscipleResult, SeekerResult } from '@/lib/types'


export const dynamic = 'force-dynamic'
export default async function DashboardPage({
  searchParams,
}: {
  searchParams?: Record<string, string | string[] | undefined>
}) {
  const user = await requireMember(pathWithQuery('/dashboard', searchParams))
  const newReadingHref = interpretationPath(user.effectivePlan)
  const [dreams, journal] = await Promise.all([listDreams(user.id), listJournal(user.id)])
  const scriptures = new Set<string>()
  let hebrew = 0
  let greek = 0
  for (const dream of dreams) {
    const result = dream.result as SeekerResult | DiscipleResult
    for (const symbol of result.symbols) {
      if (symbol.strongs.startsWith('H')) hebrew += 1
      if (symbol.strongs.startsWith('G')) greek += 1
      if ('scriptures' in symbol) {
        for (const item of symbol.scriptures) scriptures.add(item.reference)
      }
    }
    if ('scriptureAnchor' in result) scriptures.add(result.scriptureAnchor)
  }
  const patterns = recurringPatterns(dreams, journal)
  const verse = verseOfTheDay()

  return (
    <MemberShell active="/dashboard">
        <h2 className="page-heading">Dashboard</h2>
        {newReadingHref ? (
          <p className="new-reading-wrap">
            <Link href={newReadingHref} className="gold-btn new-reading-btn">New Dream Interpretation</Link>
          </p>
        ) : null}
        <p className="welcome">Welcome back. Here is a quick view of your account.</p>
        <div className="cards">
          <Link href="/readings" className="card"><div className="num">{dreams.length}</div><div className="label">Dream Interpretations</div></Link>
          <Link href="/journal" className="card"><div className="num">{journal.length}</div><div className="label">Journal Entries</div></Link>
          <Link href="/readings" className="card"><div className="num">{patterns.length}</div><div className="label">Recurring Symbols</div></Link>
          <div className="card"><div className="num">{scriptures.size}</div><div className="label">Scripture References</div></div>
          <div className="card">
            <div className="num lang-counts">
              <div>{hebrew} Hebrew</div>
              <div>{greek} Greek</div>
            </div>
            <div className="label">Original language words you've dreamt about</div>
          </div>
          <div className="card" style={{ gridColumn: '1 / -1', textAlign: 'left' }}>
            <div className="label" style={{ marginBottom: '0.4rem' }}>Verse of the Day</div>
            <div style={{ fontSize: '0.95rem', lineHeight: 1.5 }}>{verse.text}</div>
            <div style={{ fontSize: '0.8rem', color: 'var(--gold)', marginTop: '0.3rem' }}>{verse.ref}</div>
          </div>
        </div>
        <div className="dash-section-title">RECENT DREAMS</div>
        {dreams.slice(0, 5).map((dream) => (
          <div className="recent" key={dream.id}>
            <div>
              <div className="title">{dream.title}</div>
              <div className="date">{formatDay(dream.dreamDate)}</div>
            </div>
            <Link href={`/interpretations/${dream.id}`}>View →</Link>
          </div>
        ))}
        {dreams.length === 0 ? <p className="sub">No saved dreams yet.</p> : null}
    </MemberShell>
  )
}
