import type { Metadata } from 'next'
import Link from 'next/link'
import { MemberShell } from '@/components/owner/MemberShell'
import { OwnerHeader } from '@/components/owner/OwnerHeader'
import { MatchRatingLine } from '@/components/owner/MatchRatingLine'
import { SharedDreamsSubmit } from '@/components/owner/SharedDreamsSubmit'
import { OwnerFooter } from '@/components/owner/SiteChrome'
import { formatDay } from '@/lib/format'
import { getCurrentUser } from '@/lib/session'
import { RESULT_NOUN_TITLE } from '@/lib/site-copy'
import { listApprovedTestimonies, listDreams } from '@/lib/store'
import { TESTIMONY_PUBLIC_NOTE, toPublicTestimony } from '@/lib/testimonies'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Shared Dreams — Dream Realm',
  description: 'Personal dreams shared by Dream Realm members, after review.',
  openGraph: {
    title: 'Shared Dreams — Dream Realm',
    description: 'Personal dreams shared by Dream Realm members, after review.',
  },
  twitter: {
    title: 'Shared Dreams — Dream Realm',
    description: 'Personal dreams shared by Dream Realm members, after review.',
  },
}

export default async function SharedDreamsPage() {
  const user = await getCurrentUser()
  const stories = (await listApprovedTestimonies()).map(toPublicTestimony)
  const dreams = user && (user.effectivePlan === 'seeker' || user.effectivePlan === 'disciple')
    ? (await listDreams(user.id)).map((dream) => ({ id: dream.id, title: dream.title, dreamDate: dream.dreamDate }))
    : []

  const member = user?.effectivePlan === 'seeker' || user?.effectivePlan === 'disciple'
  const content = (
      <div className="owner-container wide">
        <h1 className="page-title">Shared Dreams</h1>
        <p className="lead">{TESTIMONY_PUBLIC_NOTE}</p>
        {user ? (
          <SharedDreamsSubmit plan={user.effectivePlan} accountName={user.name} dreams={dreams} />
        ) : (
          <p className="lead">
            <Link href="/sign-in?next=/shared-dreams">Sign in</Link> to offer a saved dream for public review.
            Shared Dreams is for members 18 and older.
          </p>
        )}
        {stories.length === 0 ? (
          <p className="lead">No shared dreams are published yet.</p>
        ) : (
          stories.map((story) => (
            <article className="testimony-card" key={story.id}>
              <p className="testimony-by">{story.displayName}</p>
              <p className="dreamed-chip">{formatDay(story.dreamDate)}</p>
              <div className="section-title">THE DREAM</div>
              <p>{story.dreamText}</p>
              <div className="section-title">{RESULT_NOUN_TITLE.toUpperCase()}</div>
              <p>{story.interpretationExcerpt}</p>
              {story.whatHappened.trim() ? (
                <>
                  <div className="section-title">WHAT ACTUALLY HAPPENED</div>
                  <p>{story.whatHappened}</p>
                </>
              ) : null}
              <MatchRatingLine rating={story.matchRating} />
              <p className="footer-note">{RESULT_NOUN_TITLE} {formatDay(story.readingDate)}</p>
            </article>
          ))
        )}
      </div>
  )

  if (member) {
    return <MemberShell active="/shared-dreams">{content}</MemberShell>
  }

  return (
    <div className="owner-page">
      <OwnerHeader logoHref="/" />
      {content}
      <OwnerFooter />
    </div>
  )
}
