import type { Metadata } from 'next'
import { DiscipleResultView, SeekerResultView } from '@/components/owner/ResultViews'
import { OwnerFooter } from '@/components/owner/SiteChrome'
import { OwnerHeader } from '@/components/owner/OwnerHeader'
import { getSharedDream } from '@/lib/store'
import type { DiscipleResult } from '@/lib/types'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: 'Shared interpretation — Dream Realm',
}

export default async function SharedReadingPage({ params }: { params: { token: string } }) {
  const dream = await getSharedDream(params.token)

  return (
    <div className="owner-page">
      <OwnerHeader back={false} logoHref="/" />
      <div className="owner-container wide print-reading">
        {!dream ? (
          <>
            <h1 className="page-title">This shared interpretation is not available</h1>
            <p className="lead">The link may have been revoked, or it may be incomplete.</p>
          </>
        ) : dream.tier === 'seeker' ? (
          <SeekerResultView dream={dream} shared />
        ) : (
          <DiscipleResultView
            dreamText={dream.dreamText}
            result={dream.result as DiscipleResult}
            createdAt={dream.createdAt}
            dreamDate={dream.dreamDate}
            unfoldNote={dream.unfoldNote ?? ''}
            shared
          />
        )}
      </div>
      <OwnerFooter />
    </div>
  )
}
