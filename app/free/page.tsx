import { DreamForm } from '@/components/owner/DreamForm'
import { OwnerHeader } from '@/components/owner/OwnerHeader'
import { OwnerFooter } from '@/components/owner/SiteChrome'
import { pageMetadata } from '@/lib/page-metadata'

export const metadata = pageMetadata('Free Dream Mapping', 'Start a free Dream Mapping.')

export const dynamic = 'force-dynamic'

export default function FreePage() {
  return (
    <div className="owner-page">
      <OwnerHeader />
      <div className="owner-container">
        <h1 className="visually-hidden">Dream Mapping</h1>
        <p className="lead">Enter your dream for a basic Scripture-based look at key symbols.</p>
        <DreamForm
          tier="free"
          buttonLabel="Map this dream"
        />
      </div>
      <OwnerFooter />
    </div>
  )
}
