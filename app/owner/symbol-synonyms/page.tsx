import { OwnerHeader } from '@/components/owner/OwnerHeader'
import { OwnerFooter } from '@/components/owner/SiteChrome'
import { SymbolSynonymsOwnerClient } from '@/components/owner/SymbolSynonymsOwnerClient'
import { pageMetadata } from '@/lib/page-metadata'
import { requireOwner } from '@/lib/require-owner'
import { ensureSynonymMapLoaded, listSynonymHistory } from '@/lib/synonym-map'

export const metadata = pageMetadata('Symbol synonym map', 'Owner tools for the symbol synonym map.')

export const dynamic = 'force-dynamic'

export default async function SymbolSynonymsPage() {
  await requireOwner('/owner/symbol-synonyms')
  const map = await ensureSynonymMapLoaded()
  const history = await listSynonymHistory()

  return (
    <div className="owner-page">
      <OwnerHeader back={false} />
      <div className="owner-container wide">
        <h1 className="page-title">Symbol synonym map</h1>
        <p className="lead">
          Each group is one canonical symbol and the words that belong with it. Changes take effect for Your Patterns as soon as they are saved.
        </p>
        <SymbolSynonymsOwnerClient initialMap={map} initialHistory={history} />
      </div>
      <OwnerFooter />
    </div>
  )
}
