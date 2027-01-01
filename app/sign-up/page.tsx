import { Suspense } from 'react'
import { OwnerHeader } from '@/components/owner/OwnerHeader'
import { OwnerFooter } from '@/components/owner/SiteChrome'
import { SignUpForm } from '@/components/owner/SignUpForm'
import { pageMetadata } from '@/lib/page-metadata'

export const metadata = pageMetadata('Sign up', 'Create a Dream Realm account.')

export const dynamic = 'force-dynamic'

export default function SignUpPage() {
  return (
    <div className="owner-page">
      <OwnerHeader />
      <Suspense>
        <SignUpForm />
      </Suspense>
      <OwnerFooter />
    </div>
  )
}
