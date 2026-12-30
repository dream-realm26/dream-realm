import type { Metadata } from 'next'
import { Suspense } from 'react'
import { OwnerHeader } from '@/components/owner/OwnerHeader'
import { OwnerFooter } from '@/components/owner/SiteChrome'
import { ResetPasswordForm } from '@/components/owner/ResetPasswordForm'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Reset Password — Dream Realm',
  referrer: 'no-referrer',
  robots: { index: false, follow: false },
}

export default function ResetPasswordPage() {
  return (
    <div className="owner-page">
      <OwnerHeader />
      <Suspense>
        <ResetPasswordForm />
      </Suspense>
      <OwnerFooter />
    </div>
  )
}
