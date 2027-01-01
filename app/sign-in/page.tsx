import { Suspense } from 'react'
import { OwnerHeader } from '@/components/owner/OwnerHeader'
import { OwnerFooter } from '@/components/owner/SiteChrome'
import { SignInForm } from '@/components/owner/SignInForm'
import { pageMetadata } from '@/lib/page-metadata'

export const metadata = pageMetadata('Sign in', 'Sign in to your Dream Realm account.')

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
