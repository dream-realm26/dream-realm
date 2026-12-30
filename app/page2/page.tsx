import { OwnerHeader } from '@/components/owner/OwnerHeader'
import { OwnerFooter } from '@/components/owner/SiteChrome'
import { Page2Plans } from '@/components/owner/Page2Plans'
import { TesterCodeBox } from '@/components/owner/TesterCodeBox'
import { getCurrentUser } from '@/lib/session'
import { hasStripe } from '@/lib/stripe'

export const dynamic = 'force-dynamic'

export default async function Page2({
  searchParams,
}: {
  searchParams?: { upgrade?: string }
}) {
  const user = await getCurrentUser()
  const upgradeNote =
    searchParams?.upgrade === 'disciple'
      ? 'The Disciple Account is required for that page. Choose Disciple to upgrade.'
      : searchParams?.upgrade === 'seeker'
        ? 'Seeker Access is required for that page. Choose Seeker or Disciple to continue.'
        : ''

  return (
    <div className="owner-page">
      <OwnerHeader back={false} />
      <div className="page2-verse">“Do not interpretations belong to God?” — Genesis 40:8</div>
      <section className="page2-hero">
        <div className="page2-hero-content">
          <h1>Biblical Dream Interpretation</h1>
          <p className="page2-subtitle">Hebrew & Greek word-based insights grounded in Scripture</p>
        </div>
      </section>
      {upgradeNote ? <p className="setup-note">{upgradeNote}</p> : null}
      <TesterCodeBox signedIn={Boolean(user)} testerActive={Boolean(user?.testerAccessEndsAt)} />
      <Page2Plans paymentsReady={hasStripe()} />
      <OwnerFooter />
    </div>
  )
}
