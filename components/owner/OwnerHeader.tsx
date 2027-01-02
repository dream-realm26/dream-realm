import { getCurrentUser } from '@/lib/session'
import { SiteHeader } from './SiteHeader'

export async function OwnerHeader(_props?: { back?: boolean; logoHref?: string }) {
  const user = await getCurrentUser()
  return <SiteHeader signedIn={Boolean(user)} />
}
