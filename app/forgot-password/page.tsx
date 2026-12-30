import type { Metadata } from 'next'
import { OwnerHeader } from '@/components/owner/OwnerHeader'
import { OwnerFooter } from '@/components/owner/SiteChrome'
import { ForgotPasswordForm } from '@/components/owner/ForgotPasswordForm'
import { passwordResetAvailable } from '@/lib/password-reset'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Forgot Password — Dream Realm',
  robots: { index: false, follow: false },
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
