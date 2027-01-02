import { MemberShell } from '@/components/owner/MemberShell'
import { OwnerHeader } from '@/components/owner/OwnerHeader'
import { OwnerFooter } from '@/components/owner/SiteChrome'
import { Page2Plans } from '@/components/owner/Page2Plans'
import { TesterCodeBox } from '@/components/owner/TesterCodeBox'
import { pageMetadata } from '@/lib/page-metadata'
import { getCurrentUser } from '@/lib/session'
import { dreamImageCreditsOpen } from '@/lib/dream-image-credits'
import { hasStripe } from '@/lib/stripe'

export const metadata = pageMetadata('Plans', 'Free, Seeker, Disciple, and one-time Dream Mapping plans.')

export const dynamic = 'force-dynamic'

export default async function Page2({
  searchParams,
}: {
  searchParams?: Promise<{ upgrade?: string } | undefined>
}) {
  const user = await getCurrentUser()
  const resolved = await searchParams
  const upgradeNote =
    resolved?.upgrade === 'disciple'
      ? 'The Disciple Account is required for that page. Choose Disciple to upgrade.'
      : resolved?.upgrade === 'seeker'
        ? 'Seeker Access is required for that page. Choose Seeker or Disciple to continue.'
        : ''

  const member = user?.effectivePlan === 'seeker' || user?.effectivePlan === 'disciple'
  const body = (
    <>
      <div className="page2-verse">“Do not interpretations belong to God?” — Genesis 40:8</div>
      <section className="page2-hero">
        <div className="page2-hero-content">
          <h1>Biblical Dream Mapping</h1>
          <p className="page2-subtitle">Hebrew & Greek word-based insights grounded in Scripture</p>
        </div>
      </section>
      {upgradeNote ? <p className="setup-note">{upgradeNote}</p> : null}
      <TesterCodeBox signedIn={Boolean(user)} testerActive={Boolean(user?.testerAccessEndsAt)} />
      <Page2Plans paymentsReady={hasStripe()} creditsOpen={dreamImageCreditsOpen()} />
    </>
  )

  if (member) {
    return <MemberShell active="/page2">{body}</MemberShell>
  }

  return (
    <div className="owner-page">
      <OwnerHeader back={false} />
      {body}
      <OwnerFooter />
    </div>
  )
}
