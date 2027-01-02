import { MemberShell } from '@/components/owner/MemberShell'
import { TestimoniesOwnerClient } from '@/components/owner/TestimoniesOwnerClient'
import { pageMetadata } from '@/lib/page-metadata'
import { requireOwner } from '@/lib/require-owner'
import { listTestimonies } from '@/lib/store'

export const metadata = pageMetadata('Shared Dreams review', 'Owner review of shared dreams.')

export const dynamic = 'force-dynamic'

export default async function OwnerTestimoniesPage() {
  await requireOwner('/owner/testimonies')
  const testimonies = (await listTestimonies()).map((item) => ({
    id: item.id,
    displayName: item.displayName,
    displayChoice: item.displayChoice,
    dreamText: item.dreamText,
    interpretationExcerpt: item.interpretationExcerpt,
    whatHappened: item.whatHappened,
    matchRating: item.matchRating,
    dreamDate: item.dreamDate,
    readingDate: item.readingDate,
    status: item.status,
    createdAt: item.createdAt,
    reviewedAt: item.reviewedAt,
  }))

  return (
    <MemberShell active="/admin">
      <div className="owner-container">
        <h1 className="page-title">Shared Dreams</h1>
        <p className="lead">Review dreams members offered to share. Only approved shared dreams appear on the public page.</p>
        <TestimoniesOwnerClient initial={testimonies} />
      </div>
    </MemberShell>
  )
}
