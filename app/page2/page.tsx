import { OwnerHeader } from '@/components/owner/OwnerHeader'
import { OwnerFooter } from '@/components/owner/SiteChrome'
import { Page2Plans } from '@/components/owner/Page2Plans'
import { hasStripe } from '@/lib/stripe'

export const dynamic = 'force-dynamic'

export default function Page2({
  searchParams,
}: {
  searchParams?: { upgrade?: string }
}) {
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
      <div className="disclaimer-box">
        <strong>Disclaimer</strong>
        Please remain in continual prayer about your dream before taking any action based on what you find here. The purpose of this website is to provide biblical references and AI-assisted interpretations to help you reflect on and study your dreams in light of Scripture. Exercise spiritual discernment in all things—test everything against God’s Word, and always seek the guidance of the Holy Spirit, your pastor, and trusted spiritual advisors as you consider any next steps.
      </div>
      {upgradeNote ? <p className="setup-note">{upgradeNote}</p> : null}
      <Page2Plans paymentsReady={hasStripe()} />
      <OwnerFooter />
    </div>
  )
}
