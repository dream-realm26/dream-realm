import Link from 'next/link'
import { MemberShell } from '@/components/owner/MemberShell'
import { VerseOfTheDayCard } from '@/components/owner/VerseOfTheDayCard'
import { formatDay, recurringPatterns } from '@/lib/format'
import { pageMetadata } from '@/lib/page-metadata'
import type { SearchParamsInput } from '@/lib/page-props'
import { requireMember } from '@/lib/require-member'
import { pathWithQuery } from '@/lib/safe-next'
import { buildScriptureIndex } from '@/lib/scripture-history'
import { DreamImageCreditNote } from '@/components/owner/DreamImageCreditNote'
import { getDreamImageCredits, listDreams, listJournal } from '@/lib/store'
import { interpretationPath } from '@/lib/tester'
import type { DiscipleResult, SeekerResult } from '@/lib/types'

export const metadata = pageMetadata('Dashboard', 'A quick view of saved Dream Mappings, journal entries, and Scripture references.')

export const dynamic = 'force-dynamic'
export default async function DashboardPage({
  searchParams,
}: {
  searchParams?: SearchParamsInput
}) {
  const user = await requireMember(pathWithQuery('/dashboard', await searchParams))
  const newReadingHref = interpretationPath(user.effectivePlan)
  const [dreams, journal, imageCredits] = await Promise.all([
    listDreams(user.id),
    listJournal(user.id),
    getDreamImageCredits(user.id),
  ])
  const scriptures = buildScriptureIndex(dreams, journal)
  let hebrew = 0
  let greek = 0
  for (const dream of dreams) {
    const result = dream.result as SeekerResult | DiscipleResult
    for (const symbol of result.symbols) {
      if (symbol.strongs.startsWith('H')) hebrew += 1
      if (symbol.strongs.startsWith('G')) greek += 1
    }
  }
  const patterns = recurringPatterns(dreams, journal)

  return (
    <MemberShell active="/dashboard">
        <h1 className="page-heading">Dashboard</h1>
        {newReadingHref ? (
          <p className="new-reading-wrap">
            <Link href={newReadingHref} className="gold-btn new-reading-btn">New Dream Mapping</Link>
          </p>
        ) : null}
        <p className="welcome">Welcome back. Here is a quick view of your account.</p>
        <DreamImageCreditNote credits={imageCredits} plan={user.effectivePlan} />
        <div className="cards">
          <Link href="/dream-mapping" className="card"><div className="num">{dreams.length}</div><div className="label">Dream Mapping</div></Link>
          <Link href="/journal" className="card"><div className="num">{journal.length}</div><div className="label">Journal Entries</div></Link>
          <Link href="/dream-mapping?tab=patterns" className="card"><div className="num">{patterns.length}</div><div className="label">Recurring Symbols</div></Link>
          <Link href="/scripture" className="card"><div className="num">{scriptures.length}</div><div className="label">Scripture References</div></Link>
          <div className="card">
            <div className="num lang-counts">
              <div>{hebrew} Hebrew</div>
              <div>{greek} Greek</div>
            </div>
            <div className="label">Original language words you've dreamt about</div>
          </div>
          <VerseOfTheDayCard />
        </div>
        <div className="dash-section-title">RECENT DREAMS</div>
        {dreams.slice(0, 5).map((dream) => (
          <div className="recent" key={dream.id}>
            <div>
              <div className="title">{dream.title}</div>
              <div className="date">{formatDay(dream.dreamDate)}</div>
            </div>
            <Link href={`/dream-mapping/${dream.id}`}>View →</Link>
          </div>
        ))}
        {dreams.length === 0 ? <p className="sub">No saved dreams yet.</p> : null}
    </MemberShell>
  )
}
