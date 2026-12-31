import Link from 'next/link'
import { MemberShell } from '@/components/owner/MemberShell'
import { requireMember } from '@/lib/require-member'
import { pathWithQuery } from '@/lib/safe-next'
import { listDreams } from '@/lib/store'
import type { DiscipleResult } from '@/lib/types'


export const dynamic = 'force-dynamic'
export default async function ScripturePage({
  searchParams,
}: {
  searchParams?: Record<string, string | string[] | undefined>
}) {
  const user = await requireMember(pathWithQuery('/scripture', searchParams))
  const dreams = await listDreams(user.id)
  const items: { reference: string; quote: string; dreamId: string; title: string }[] = []

  for (const dream of dreams) {
    if (dream.tier !== 'disciple') continue
    const result = dream.result as DiscipleResult
    if (result.scriptureAnchor) {
      items.push({
        reference: result.scriptureAnchor,
        quote: result.scriptureAnchorQuote || 'Scripture anchor for this mapping.',
        dreamId: dream.id,
        title: dream.title,
      })
    }
    for (const symbol of result.symbols) {
      for (const scripture of symbol.scriptures) {
        items.push({
          reference: scripture.reference,
          quote: scripture.quote,
          dreamId: dream.id,
          title: dream.title,
        })
      }
    }
  }

  return (
    <MemberShell active="/scripture">
        <h2 className="page-heading">Scripture Index</h2>
        <p className="sub">Scriptures referenced across your saved mappings.</p>
        {items.map((item, i) => (
          <div className="entry" key={`${item.reference}-${i}`}>
            <div className="entry-title">{item.reference}</div>
            <p className="entry-preview">{item.quote}</p>
            <Link href={`/interpretations/${item.dreamId}`} className="entry-link">
              From {item.title} →
            </Link>
          </div>
        ))}
        {items.length === 0 ? <p className="sub">No scripture references saved yet.</p> : null}
    </MemberShell>
  )
}
