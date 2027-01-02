'use client'

import { useEffect, useState } from 'react'
import {
  DREAM_IMAGE_LEAVE_WARNING,
  DREAM_IMAGE_UNSAVED_NOTICE,
} from '@/lib/dream-image-credits'
import { DREAM_IMAGES_COMING_SOON, DREAM_IMAGES_COMING_SOON_BUTTON } from '@/lib/dream-images'
import { DreamImageCredits } from './DreamImageCredits'

export function EphemeralDreamImage({
  dream,
  endpoint,
  creditsOpen,
  showBuy,
  initialCredits = 0,
}: {
  dream: string
  endpoint: '/api/dream-image' | '/api/one-time/dream-image'
  creditsOpen: boolean
  showBuy: boolean
  initialCredits?: number
}) {
  const [credits, setCredits] = useState(initialCredits)
  const [image, setImage] = useState<string | null>(null)
  const [downloaded, setDownloaded] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [emailError, setEmailError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    let cancelled = false
    void fetch(endpoint === '/api/dream-image' ? '/api/dream-image' : '/api/one-time/dream-image')
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled && typeof data.creditsLeft === 'number') setCredits(data.creditsLeft)
      })
      .catch(() => undefined)
    return () => {
      cancelled = true
    }
  }, [endpoint])

  useEffect(() => {
    if (!image || downloaded) return
    function warn(event: BeforeUnloadEvent) {
      event.preventDefault()
      event.returnValue = DREAM_IMAGE_LEAVE_WARNING
    }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [image, downloaded])

  async function makeImage() {
    if (!creditsOpen) return
    setLoading(true)
    setError('')
    setEmailError('')
    setNotice('')
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dream }),
      })
      const data = await res.json()
      if (!res.ok) {
        if (data.notice) setNotice(data.notice)
        else setError(data.error || 'The dream image could not be created just now.')
        return
      }
      setImage(data.imageDataUrl)
      setDownloaded(false)
      if (typeof data.creditsLeft === 'number') setCredits(data.creditsLeft)
      if (data.emailError) setEmailError(data.emailError)
    } catch {
      setError('The dream image could not be created just now.')
    } finally {
      setLoading(false)
    }
  }

  function download() {
    if (!image) return
    const link = document.createElement('a')
    link.href = image
    link.download = 'dream-image.png'
    link.click()
    setDownloaded(true)
  }

  return (
    <div className="dream-image-box no-print">
      <p className="setup-note">{DREAM_IMAGE_UNSAVED_NOTICE}</p>
      {creditsOpen ? (
        <button className="gold-btn" type="button" onClick={() => void makeImage()} disabled={loading || credits <= 0 || !dream.trim()}>
          {loading ? 'Creating Dream Image...' : 'Create Dream Image'}
        </button>
      ) : (
        <>
          <button className="gold-btn dream-image-coming-soon" type="button" disabled aria-disabled="true">
            {DREAM_IMAGES_COMING_SOON_BUTTON}
          </button>
          <p className="footer-note">{DREAM_IMAGES_COMING_SOON}</p>
        </>
      )}
      {showBuy ? <DreamImageCredits credits={credits} canBuy creditsOpen={creditsOpen} /> : (
        <p className="footer-note">{credits} Dream Image {credits === 1 ? 'credit' : 'credits'}</p>
      )}
      {notice ? <p className="calm-notice" role="status">{notice}</p> : null}
      {error ? <p className="form-error">{error}</p> : null}
      {emailError ? <p className="form-error" role="status">{emailError}</p> : null}
      {image ? (
        <>
          <img src={image} alt="Dream image" />
          <button className="gold-btn dream-image-download" type="button" onClick={download}>
            Download Dream Image
          </button>
          {!downloaded ? <p className="setup-note">{DREAM_IMAGE_LEAVE_WARNING}</p> : null}
        </>
      ) : null}
    </div>
  )
}
