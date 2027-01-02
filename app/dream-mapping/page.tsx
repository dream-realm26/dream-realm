import { MemberShell } from '@/components/owner/MemberShell'
import { ReadingsClient } from '@/components/owner/ReadingsClient'
import { pageMetadata } from '@/lib/page-metadata'
import type { SearchParamsInput } from '@/lib/page-props'
import { requireMember } from '@/lib/require-member'
import { pathWithQuery } from '@/lib/safe-next'
import { DREAM_MAPPING_LIST_PATH } from '@/lib/site-copy'
import { listDreams } from '@/lib/store'
import { biblicalLinksForNames } from '@/lib/symbol-bible'
import { ensureSynonymMapLoaded } from '@/lib/synonym-map'

export const metadata = pageMetadata('Dream Mapping', 'Saved Dream Mappings, search, and Your Patterns.')

export const dynamic = 'force-dynamic'

export default async function DreamMappingPage({
  searchParams,
}: {
  searchParams?: SearchParamsInput
}) {
  const resolved = await searchParams
  const user = await requireMember(pathWithQuery(DREAM_MAPPING_LIST_PATH, resolved))
  const dreams = await listDreams(user.id)
  const synonymMap = await ensureSynonymMapLoaded()
  const plan = user.effectivePlan === 'disciple' ? 'disciple' : 'seeker'
  const biblicalLinks = biblicalLinksForNames(
    dreams.flatMap((dream) => (dream.result.symbols ?? []).map((symbol) => symbol.name)),
  )
  const initialTab = resolved?.tab === 'patterns' ? 'patterns' : 'readings'

  return (
    <MemberShell active={DREAM_MAPPING_LIST_PATH}>
      <ReadingsClient
        plan={plan}
        dreams={dreams}
        biblicalLinks={biblicalLinks}
        initialTab={initialTab}
        synonymGroups={synonymMap.groups}
        synonymPriority={synonymMap.priority}
      />
    </MemberShell>
  )
}
