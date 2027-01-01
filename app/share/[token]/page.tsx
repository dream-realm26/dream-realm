import type { Metadata } from 'next'
import { DiscipleResultView, SeekerResultView } from '@/components/owner/ResultViews'
import { OwnerFooter } from '@/components/owner/SiteChrome'
import { OwnerHeader } from '@/components/owner/OwnerHeader'
import { getSharedDream } from '@/lib/store'
import type { DiscipleResult } from '@/lib/types'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: 'Shared Dream Mapping — Dream Realm',
  description: 'A privately shared Dream Mapping.',
  openGraph: {
    title: 'Shared Dream Mapping — Dream Realm',
    description: 'A privately shared Dream Mapping.',
  },
  twitter: {
    title: 'Shared Dream Mapping — Dream Realm',
    description: 'A privately shared Dream Mapping.',
  },
}

export default async function SharedReadingPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  const dream = await getSharedDream(token)

  return (
    <div className="owner-page">
      <OwnerHeader back={false} logoHref="/" />
      <div className="owner-container wide print-reading">
        {!dream ? (
          <>
            <h1 className="page-title">This shared mapping is not available</h1>
            <p className="lead">The link may have been revoked, or it may be incomplete.</p>
          </>
        ) : dream.tier === 'seeker' ? (
          <>
            <h1 className="page-title">Shared Dream Mapping</h1>
            <SeekerResultView dream={dream} shared />
          </>
        ) : (
          <>
            <h1 className="page-title">Shared Dream Mapping</h1>
          <DiscipleResultView
            dreamText={dream.dreamText}
            result={dream.result as DiscipleResult}
            createdAt={dream.createdAt}
            dreamDate={dream.dreamDate}
            unfoldNote={dream.unfoldNote ?? ''}
            shared
          />
          </>
        )}
      </div>
      <OwnerFooter />
    </div>
  )
}
