import type { Metadata } from 'next'
import { OwnerHeader } from '@/components/owner/OwnerHeader'
import { OwnerFooter } from '@/components/owner/SiteChrome'
import { formatDay } from '@/lib/format'
import { listApprovedTestimonies } from '@/lib/store'
import { TESTIMONY_PUBLIC_NOTE, toPublicTestimony } from '@/lib/testimonies'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Stories that unfolded — Dream Realm',
  description: 'Personal stories from Dream Realm members, shared with consent.',
}

export default async function TestimoniesPage() {
  const stories = (await listApprovedTestimonies()).map(toPublicTestimony)

  return (
    <div className="owner-page">
      <OwnerHeader logoHref="/" />
      <div className="owner-container wide">
        <h1 className="page-title">Stories that unfolded</h1>
        <p className="lead">{TESTIMONY_PUBLIC_NOTE}</p>
        {stories.length === 0 ? (
          <p className="lead">No stories are published yet.</p>
        ) : (
          stories.map((story) => (
            <article className="testimony-card" key={story.id}>
              <p className="testimony-by">{story.displayName}</p>
              <p className="dreamed-chip">{formatDay(story.dreamDate)}</p>
              <div className="section-title">THE DREAM</div>
              <p>{story.dreamText}</p>
              <div className="section-title">FROM THE INTERPRETATION</div>
              <p>{story.interpretationExcerpt}</p>
              <div className="section-title">WHAT ACTUALLY HAPPENED</div>
              <p>{story.whatHappened}</p>
              <p className="footer-note">Interpretation {formatDay(story.readingDate)}</p>
            </article>
          ))
        )}
      </div>
      <OwnerFooter />
    </div>
  )
}
