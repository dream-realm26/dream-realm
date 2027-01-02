import type { Metadata } from 'next'
import Link from 'next/link'
import { MemberShell } from '@/components/owner/MemberShell'
import { OwnerHeader } from '@/components/owner/OwnerHeader'
import { SharedDreamsBoard, type MemberSharedDream } from '@/components/owner/SharedDreamsBoard'
import { SharedDreamsSubmit } from '@/components/owner/SharedDreamsSubmit'
import { OwnerFooter } from '@/components/owner/SiteChrome'
import { getCurrentUser } from '@/lib/session'
import { listApprovedTestimonies, listDreams, listTestimoniesForUser } from '@/lib/store'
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
  const [approved, dreams, memberTestimonies] = await Promise.all([
    listApprovedTestimonies(),
    user ? listDreams(user.id) : Promise.resolve([]),
    user ? listTestimoniesForUser(user.id) : Promise.resolve([]),
  ])
  const stories = approved.map(toPublicTestimony)
  const shareDreams = user && (user.effectivePlan === 'seeker' || user.effectivePlan === 'disciple')
    ? dreams.map((dream) => ({ id: dream.id, title: dream.title, dreamDate: dream.dreamDate }))
    : []
  const titles = new Map(dreams.map((dream) => [dream.id, dream.title]))
  const memberItems: MemberSharedDream[] = memberTestimonies.map((item) => ({
    id: item.id,
    dreamId: item.dreamId,
    title: titles.get(item.dreamId) || item.dreamText.slice(0, 80),
    submittedAt: item.createdAt,
    displayName: item.displayName,
    status: item.status,
  }))

  const member = user?.effectivePlan === 'seeker' || user?.effectivePlan === 'disciple'
  const content = (
      <div className="owner-container wide">
        <h1 className="page-title">Shared Dreams</h1>
        <p className="lead">{TESTIMONY_PUBLIC_NOTE}</p>
        <SharedDreamsBoard signedIn={Boolean(user)} memberItems={memberItems} stories={stories}>
          {user ? (
            <SharedDreamsSubmit plan={user.effectivePlan} accountName={user.name} dreams={shareDreams} />
          ) : (
            <p className="lead">
              <Link href="/sign-in?next=/shared-dreams">Sign in</Link> to offer a saved dream for public review.
              Shared Dreams is for members 18 and older.
            </p>
          )}
        </SharedDreamsBoard>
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
