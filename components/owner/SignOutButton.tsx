'use client'

import { signOut } from 'next-auth/react'

export function SignOutButton() {
  return (
    <button
      type="button"
      className="nav-item sign-out"
      onClick={() => signOut({ callbackUrl: '/' })}
    >
      Sign Out
    </button>
  )
}
