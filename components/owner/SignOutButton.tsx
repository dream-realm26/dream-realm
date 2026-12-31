'use client'

import { signOut } from 'next-auth/react'

export function SignOutButton({ onClick }: { onClick?: () => void }) {
  return (
    <button
      type="button"
      className="nav-item sign-out"
      onClick={() => {
        onClick?.()
        void signOut({ callbackUrl: '/' })
      }}
    >
      Sign Out
    </button>
  )
}
