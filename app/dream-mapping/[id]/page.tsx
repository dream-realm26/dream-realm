import Link from 'next/link'
import { notFound } from 'next/navigation'
import { DeleteMappingButton } from '@/components/owner/DeleteMappingButton'
import { DiscipleResultView, SeekerResultView } from '@/components/owner/ResultViews'
import { MemberShell } from '@/components/owner/MemberShell'
import { requireMember } from '@/lib/require-member'
import { pageMetadata } from '@/lib/page-metadata'
import type { RouteParams, SearchParamsInput } from '@/lib/page-props'
import { pathWithQuery } from '@/lib/safe-next'
import { DREAM_MAPPING_LIST_PATH, dreamMappingPath } from '@/lib/site-copy'
import { dreamImageCreditsOpen } from '@/lib/dream-image-credits'
import { isDreamImagesEnabled } from '@/lib/dream-images'
import { getDream, getDreamImageCredits, listDreamImages } from '@/lib/store'
import { audienceFromPlan } from '@/lib/features'
import type { DiscipleResult } from '@/lib/types'

export const metadata = pageMetadata('Dream Mapping', 'A saved Dream Mapping.')

export const dynamic = 'force-dynamic'

export default async function DreamMappingDetailPage({
  params,
  searchParams,
}: {
  params: RouteParams<{ id: string }>
  searchParams?: SearchParamsInput
}) {
  const { id } = await params
  const user = await requireMember(pathWithQuery(dreamMappingPath(id), await searchParams))
  const dream = await getDream(user.id, id)
  if (!dream) notFound()

  const images = await listDreamImages(user.id, dream.id)
  const creditsLeft = await getDreamImageCredits(user.id)
  const dreamImagesEnabled = isDreamImagesEnabled()
  const creditsOpen = dreamImageCreditsOpen()

  return (
    <MemberShell active={DREAM_MAPPING_LIST_PATH}>
      <p className="result-empty-actions">
        <Link href={DREAM_MAPPING_LIST_PATH} className="list-link">Back to Dream Mapping</Link>
      </p>
      {dream.tier === 'seeker' ? (
        <SeekerResultView
          dream={dream}
          audience={audienceFromPlan(user.effectivePlan)}
          accountName={user.name}
          creditsLeft={creditsLeft}
          dreamImagesEnabled={dreamImagesEnabled}
          creditsOpen={creditsOpen}
          existingImage={images[0]?.imageDataUrl ?? null}
        />
      ) : (
        <DiscipleResultView
          dreamText={dream.dreamText}
          result={dream.result as DiscipleResult}
          createdAt={dream.createdAt}
          dreamDate={dream.dreamDate}
          dreamId={dream.id}
          imagesLeft={creditsLeft}
          dreamImagesEnabled={dreamImagesEnabled}
          creditsOpen={creditsOpen}
          existingImage={images[0]?.imageDataUrl ?? null}
          unfoldNote={dream.unfoldNote ?? ''}
          audience={audienceFromPlan(user.effectivePlan)}
          accountName={user.name}
        />
      )}
      <p className="result-empty-actions">
        <DeleteMappingButton dreamId={dream.id} redirectTo={DREAM_MAPPING_LIST_PATH} />
      </p>
    </MemberShell>
  )
}
