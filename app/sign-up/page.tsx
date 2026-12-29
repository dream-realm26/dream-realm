import { OwnerHeader } from '@/components/owner/OwnerHeader'
import { OwnerFooter } from '@/components/owner/SiteChrome'
import { SignUpForm } from '@/components/owner/SignUpForm'

export const dynamic = 'force-dynamic'

export default function SignUpPage() {
  return (
    <div className="owner-page">
      <OwnerHeader />
      <SignUpForm />
      <OwnerFooter />
    </div>
  )
}
