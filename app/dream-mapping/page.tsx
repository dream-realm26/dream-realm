import { MemberShell } from '@/components/owner/MemberShell'
import { ReadingsClient } from '@/components/owner/ReadingsClient'
import { requireMember } from '@/lib/require-member'
import { pathWithQuery } from '@/lib/safe-next'
import { DREAM_MAPPING_LIST_PATH } from '@/lib/site-copy'
import { listDreams } from '@/lib/store'
import { biblicalLinksForNames } from '@/lib/symbol-bible'

export const dynamic = 'force-dynamic'

export default async function DreamMappingPage({
  searchParams,
}: {
  searchParams?: Record<string, string | string[] | undefined>
}) {
  const user = await requireMember(pathWithQuery(DREAM_MAPPING_LIST_PATH, searchParams))
  const dreams = await listDreams(user.id)
  const plan = user.effectivePlan === 'disciple' ? 'disciple' : 'seeker'
  const biblicalLinks = biblicalLinksForNames(
    dreams.flatMap((dream) => (dream.result.symbols ?? []).map((symbol) => symbol.name)),
  )

  return (
    <MemberShell active={DREAM_MAPPING_LIST_PATH}>
      <ReadingsClient plan={plan} dreams={dreams} biblicalLinks={biblicalLinks} />
    </MemberShell>
  )
}
