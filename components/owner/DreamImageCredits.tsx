'use client'

import { useState } from 'react'
import {
  DREAM_IMAGE_CREDITS_COMING_SOON,
  DREAM_IMAGE_PACKS,
} from '@/lib/dream-image-credits'

export function DreamImageCredits({
  credits,
  canBuy,
  creditsOpen,
  showBalance = true,
}: {
  credits: number
  canBuy: boolean
  creditsOpen: boolean
  showBalance?: boolean
}) {
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState<string | null>(null)
  if (!canBuy) return null

  async function buy(packId: string) {
    setBusy(packId)
    setMessage('')
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kind: 'dream-image-credits', packId }),
      })
      const data = await res.json()
      if (data.url) {
        window.location.href = data.url
        return
      }
      setMessage(data.error || 'Checkout could not be started just now. Please try again in a moment.')
    } catch {
      setMessage('Checkout could not be started just now. Please try again in a moment.')
    } finally {
      setBusy(null)
    }
  }

  return (
    <div className="dream-image-credits">
      {showBalance ? (
        <p className="footer-note">{credits} Dream Image {credits === 1 ? 'credit' : 'credits'}</p>
      ) : null}
      {creditsOpen ? (
        <div className="dream-image-pack-row">
          {DREAM_IMAGE_PACKS.map((pack) => (
            <button
              key={pack.id}
              type="button"
              className="outline-btn"
              disabled={busy !== null}
              onClick={() => void buy(pack.id)}
            >
              {pack.label}
            </button>
          ))}
        </div>
      ) : (
        <button type="button" className="outline-btn" disabled aria-disabled="true">
          {DREAM_IMAGE_CREDITS_COMING_SOON}
        </button>
      )}
      {message ? <p className="setup-note" role="status">{message}</p> : null}
    </div>
  )
}
