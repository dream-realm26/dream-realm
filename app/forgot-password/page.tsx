import type { Metadata } from 'next'
import { OwnerHeader } from '@/components/owner/OwnerHeader'
import { OwnerFooter } from '@/components/owner/SiteChrome'
import { ForgotPasswordForm } from '@/components/owner/ForgotPasswordForm'
import { passwordResetAvailable } from '@/lib/password-reset'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Forgot Password — Dream Realm',
  description: 'Request a password reset link for your Dream Realm account.',
  robots: { index: false, follow: false },
  openGraph: {
    title: 'Forgot Password — Dream Realm',
    description: 'Request a password reset link for your Dream Realm account.',
  },
  twitter: {
    title: 'Forgot Password — Dream Realm',
    description: 'Request a password reset link for your Dream Realm account.',
  },
}

export default function ForgotPasswordPage() {
  return (
    <div className="owner-page">
      <OwnerHeader />
      <ForgotPasswordForm available={passwordResetAvailable()} />
      <OwnerFooter />
    </div>
  )
}
