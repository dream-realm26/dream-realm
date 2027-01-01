import { OwnerHeader } from '@/components/owner/OwnerHeader'
import { OwnerFooter } from '@/components/owner/SiteChrome'
import { TestimoniesOwnerClient } from '@/components/owner/TestimoniesOwnerClient'
import { isOwnerEmail } from '@/lib/marketing'
import { getCurrentUser } from '@/lib/session'
import { listTestimonies } from '@/lib/store'

export const dynamic = 'force-dynamic'

export default async function OwnerTestimoniesPage() {
  const user = await getCurrentUser()
  const allowed = Boolean(user && isOwnerEmail(user.email))
  const testimonies = allowed
    ? (await listTestimonies()).map((item) => ({
        id: item.id,
        displayName: item.displayName,
        displayChoice: item.displayChoice,
        dreamText: item.dreamText,
        interpretationExcerpt: item.interpretationExcerpt,
        whatHappened: item.whatHappened,
        dreamDate: item.dreamDate,
        readingDate: item.readingDate,
        status: item.status,
        createdAt: item.createdAt,
        reviewedAt: item.reviewedAt,
      }))
    : []

  return (
    <div className="owner-page">
      <OwnerHeader back={false} />
      <div className="owner-container">
        <h1 className="page-title">Shared Dreams</h1>
        {allowed ? (
          <>
            <p className="lead">Review dreams members offered to share. Only approved shared dreams appear on the public page.</p>
            <TestimoniesOwnerClient initial={testimonies} />
          </>
        ) : (
          <p className="lead">This page is only for the site owner.</p>
        )}
      </div>
      <OwnerFooter />
    </div>
  )
}
