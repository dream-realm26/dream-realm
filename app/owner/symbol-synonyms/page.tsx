import { MemberShell } from '@/components/owner/MemberShell'
import { SymbolSynonymsOwnerClient } from '@/components/owner/SymbolSynonymsOwnerClient'
import { pageMetadata } from '@/lib/page-metadata'
import { requireOwner } from '@/lib/require-owner'
import { ensureSynonymMapLoaded, listSynonymHistory } from '@/lib/synonym-map'
import { listOpenSymbolWordReviews } from '@/lib/symbol-review'

export const metadata = pageMetadata('Symbol synonym map', 'Owner tools for the symbol synonym map.')

export const dynamic = 'force-dynamic'

export default async function SymbolSynonymsPage() {
  await requireOwner('/owner/symbol-synonyms')
  const map = await ensureSynonymMapLoaded()
  const history = await listSynonymHistory()
  const reviews = await listOpenSymbolWordReviews()

  return (
    <MemberShell active="/admin">
      <div className="owner-container wide">
        <h1 className="page-title">Symbol synonym map</h1>
        <p className="lead">
          Each group is one canonical symbol and the words that belong with it. Changes take effect for Your Patterns as soon as they are saved.
          Keep words merged, with no word-study note, when they are the same original word, or when one is just a modern term for the same thing, such as snake and serpent, baby and infant, ocean and sea, or car and truck with cart and wagon.
          When two related words use different original words in both Hebrew and Greek, keep them as separate symbols and add the Hebrew and Greek words for the note. Hebrew comes first, then Greek.
        </p>
        <SymbolSynonymsOwnerClient initialMap={map} initialHistory={history} initialReviews={reviews} />
      </div>
    </MemberShell>
  )
}
