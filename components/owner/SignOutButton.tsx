'use client'

import { signOut } from 'next-auth/react'

export function SignOutButton({
  onClick,
  className = 'nav-item sign-out',
}: {
  onClick?: () => void
  className?: string
}) {
  return (
    <button
      type="button"
      className={className}
      onClick={() => {
        onClick?.()
        void signOut({ callbackUrl: '/' })
      }}
    >
      Sign Out
    </button>
  )
}
