import { notFound } from 'next/navigation'
import { DiscipleResultView, SeekerResultView } from '@/components/owner/ResultViews'
import { MemberSidebar } from '@/components/owner/SiteChrome'
import { requireMember } from '@/lib/require-member'
import { getAiLimits } from '@/lib/limits'
import { countDreamImagesThisMonth, getDream, listDreamImages } from '@/lib/store'
import type { DiscipleResult } from '@/lib/types'


export const dynamic = 'force-dynamic'
export default async function InterpretationDetailPage({ params }: { params: { id: string } }) {
  const user = await requireMember()
  const dream = await getDream(user.id, params.id)
  if (!dream) notFound()

  const images = dream.tier === 'disciple' ? await listDreamImages(user.id, dream.id) : []
  const used = user.plan === 'disciple' ? await countDreamImagesThisMonth(user.id) : 0
  const imageLimit = getAiLimits().imageMonthly

  return (
    <div className="sidebar-shell">
      <MemberSidebar active="/interpretations" />
      <main className="sidebar-main">
        {dream.tier === 'seeker' ? (
          <SeekerResultView dream={dream} />
        ) : (
          <DiscipleResultView
            dreamText={dream.dreamText}
            result={dream.result as DiscipleResult}
            createdAt={dream.createdAt}
            dreamId={dream.id}
            imagesLeft={Math.max(0, imageLimit - used)}
            imageLimit={imageLimit}
            existingImage={images[0]?.imageDataUrl ?? null}
          />
        )}
      </main>
    </div>
  )
}
