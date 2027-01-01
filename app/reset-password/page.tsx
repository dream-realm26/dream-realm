import type { Metadata } from 'next'
import { Suspense } from 'react'
import { OwnerHeader } from '@/components/owner/OwnerHeader'
import { OwnerFooter } from '@/components/owner/SiteChrome'
import { ResetPasswordForm } from '@/components/owner/ResetPasswordForm'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Reset Password — Dream Realm',
  description: 'Choose a new password for your Dream Realm account.',
  referrer: 'no-referrer',
  robots: { index: false, follow: false },
  openGraph: {
    title: 'Reset Password — Dream Realm',
    description: 'Choose a new password for your Dream Realm account.',
  },
  twitter: {
    title: 'Reset Password — Dream Realm',
    description: 'Choose a new password for your Dream Realm account.',
  },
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
