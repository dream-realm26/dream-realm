import Link from 'next/link'
import { notFound } from 'next/navigation'
import { DiscipleResultView, SeekerResultView } from '@/components/owner/ResultViews'
import { MemberShell } from '@/components/owner/MemberShell'
import { requireMember } from '@/lib/require-member'
import { getAiLimits } from '@/lib/limits'
import { pathWithQuery } from '@/lib/safe-next'
import { DREAM_MAPPING_LIST_PATH, dreamMappingPath } from '@/lib/site-copy'
import { isDreamImagesEnabled } from '@/lib/dream-images'
import { countDreamImagesThisMonth, getDream, listDreamImages } from '@/lib/store'
import { audienceFromPlan } from '@/lib/features'
import type { DiscipleResult } from '@/lib/types'

export const dynamic = 'force-dynamic'

export default async function DreamMappingDetailPage({
  params,
  searchParams,
}: {
  params: { id: string }
  searchParams?: Record<string, string | string[] | undefined>
}) {
  const user = await requireMember(pathWithQuery(dreamMappingPath(params.id), searchParams))
  const dream = await getDream(user.id, params.id)
  if (!dream) notFound()

  const images = dream.tier === 'disciple' ? await listDreamImages(user.id, dream.id) : []
  const used = user.effectivePlan === 'disciple' ? await countDreamImagesThisMonth(user.id) : 0
  const imageLimit = getAiLimits().imageMonthly

  return (
    <MemberShell active={DREAM_MAPPING_LIST_PATH}>
      <p className="result-empty-actions">
        <Link href={DREAM_MAPPING_LIST_PATH} className="list-link">Back to Dream Mapping</Link>
      </p>
      {dream.tier === 'seeker' ? (
        <SeekerResultView dream={dream} audience={audienceFromPlan(user.effectivePlan)} accountName={user.name} />
      ) : (
        <DiscipleResultView
          dreamText={dream.dreamText}
          result={dream.result as DiscipleResult}
          createdAt={dream.createdAt}
          dreamDate={dream.dreamDate}
          dreamId={dream.id}
          imagesLeft={Math.max(0, imageLimit - used)}
          imageLimit={imageLimit}
          dreamImagesEnabled={isDreamImagesEnabled()}
          existingImage={images[0]?.imageDataUrl ?? null}
          unfoldNote={dream.unfoldNote ?? ''}
          audience={audienceFromPlan(user.effectivePlan)}
          accountName={user.name}
        />
      )}
    </MemberShell>
  )
}
