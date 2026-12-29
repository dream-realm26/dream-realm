import { DreamForm } from '@/components/owner/DreamForm'
import { OwnerHeader } from '@/components/owner/OwnerHeader'
import { OwnerFooter } from '@/components/owner/SiteChrome'

export const dynamic = 'force-dynamic'

export default function FreePage() {
  return (
    <div className="owner-page">
      <OwnerHeader />
      <div className="owner-container">
        <h1 className="page-title">Free Interpretation</h1>
        <p className="lead">Enter your dream for a basic Scripture-based look at key symbols.</p>
        <div className="input-disclaimer">
          <strong>Disclaimer</strong>
          Before acting on anything you find here, stay in ongoing prayer about your dream. This site offers biblical references and AI-assisted interpretations to support your reflection and study of dreams through Scripture. Use spiritual discernment in every case—compare all results with God’s Word, and seek the guidance of the Holy Spirit, your pastor, and trusted spiritual advisors before taking any next steps.
        </div>
        <DreamForm
          tier="free"
          checkboxLabel="I have read the disclaimer and agree to remain in prayer and exercise spiritual discernment."
          buttonLabel="Interpret Free"
        />
      </div>
      <OwnerFooter />
    </div>
  )
}
