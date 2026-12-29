import { Suspense } from 'react'
import { OwnerHeader } from '@/components/owner/OwnerHeader'
import { OwnerFooter } from '@/components/owner/SiteChrome'
import { SignInForm } from '@/components/owner/SignInForm'

export const dynamic = 'force-dynamic'

export default function SignInPage() {
  return (
    <div className="owner-page">
      <OwnerHeader />
      <Suspense>
        <SignInForm />
      </Suspense>
      <OwnerFooter />
    </div>
  )
}
