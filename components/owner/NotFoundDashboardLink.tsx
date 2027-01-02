'use client'

import Link from 'next/link'
import { useSession } from 'next-auth/react'

export function NotFoundDashboardLink() {
  const { status } = useSession()
  if (status !== 'authenticated') return null
  return <Link href="/dashboard" className="gold-btn not-found-secondary">Dashboard</Link>
}
