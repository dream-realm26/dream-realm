'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import {
  DREAM_IMAGE_LEAVE_WARNING,
  DREAM_IMAGE_UNSAVED_NOTICE,
} from '@/lib/dream-image-credits'
import { DREAM_IMAGES_COMING_SOON, DREAM_IMAGES_COMING_SOON_BUTTON } from '@/lib/dream-images'

export type DreamImageChoice = {
  id: string
  title: string
  createdAt: string
  imageDataUrl: string | null
}

export function DreamImageStudio({
  signedIn,
  savesImages,
  creditsOpen,
  dreams,
  oneTimePass,
}: {
  signedIn: boolean
  savesImages: boolean
  creditsOpen: boolean
  dreams: DreamImageChoice[]
  oneTimePass: boolean
}) {
  const newest = useMemo(
    () => [...dreams].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)),
    [dreams],
  )
  const [dreamId, setDreamId] = useState(newest[0]?.id ?? '')
  const [dreamText, setDreamText] = useState('')
  const [recentDream, setRecentDream] = useState('')
  const [image, setImage] = useState<string | null>(newest[0]?.imageDataUrl ?? null)
  const [stored, setStored] = useState(Boolean(newest[0]?.imageDataUrl))
  const [downloaded, setDownloaded] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [emailError, setEmailError] = useState('')

  const canUse = signedIn || oneTimePass
  const useSavedDream = signedIn && savesImages && newest.length > 0

  useEffect(() => {
    const raw = sessionStorage.getItem('dream-realm-result')
    if (!raw) return
    try {
      const payload = JSON.parse(raw) as { dream?: unknown }
      if (typeof payload.dream === 'string' && payload.dream.trim()) setRecentDream(payload.dream.trim())
    } catch {
      setRecentDream('')
    }
  }, [])

  useEffect(() => {
    if (!image || stored || downloaded) return
    function warn(event: BeforeUnloadEvent) {
      event.preventDefault()
      event.returnValue = DREAM_IMAGE_LEAVE_WARNING
    }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [image, stored, downloaded])

  function chooseDream(id: string) {
    setDreamId(id)
    const chosen = newest.find((dream) => dream.id === id)
    setImage(chosen?.imageDataUrl ?? null)
    setStored(Boolean(chosen?.imageDataUrl))
    setDownloaded(false)
    setError('')
    setNotice('')
    setEmailError('')
  }

  async function makeImage() {
    if (!creditsOpen || !canUse) return
    const text = dreamText.trim()
    if (!useSavedDream && !text) {
      setError('Choose your most recent mapping or describe the dream first.')
      return
    }
    setLoading(true)
    setError('')
    setNotice('')
    setEmailError('')
    try {
      const endpoint = signedIn ? '/api/dream-image' : '/api/one-time/dream-image'
      const body = useSavedDream ? { dreamId } : { dream: text }
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const data = await res.json()
      if (!res.ok) {
        if (data.notice) setNotice(data.notice)
        else setError(data.error || 'The dream image could not be created just now.')
        return
      }
      setImage(data.imageDataUrl)
      setStored(Boolean(useSavedDream))
      setDownloaded(false)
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

  if (!canUse) {
    return (
      <p>
        <Link href="/sign-in?next=/dream-images" className="list-link">Sign in</Link>
        {' '}to create a Dream Image.
      </p>
    )
  }

  return (
    <div className="dream-image-studio">
      {useSavedDream ? (
        <>
          <label htmlFor="dream-image-choice">Saved dream or mapping</label>
          <select
            id="dream-image-choice"
            value={dreamId}
            disabled={!creditsOpen}
            onChange={(event) => chooseDream(event.target.value)}
          >
            {newest.map((dream) => (
              <option key={dream.id} value={dream.id}>
                {dream.title}
              </option>
            ))}
          </select>
        </>
      ) : (
        <>
          <p>Free and one-time images are shown here to download and are emailed to you. They are not stored.</p>
          {recentDream ? (
            <button
              type="button"
              className="outline-btn"
              disabled={!creditsOpen}
              onClick={() => setDreamText(recentDream)}
            >
              Use my most recent mapping
            </button>
          ) : null}
          <label htmlFor="dream-image-text">Briefly describe the dream</label>
          <textarea
            id="dream-image-text"
            value={dreamText}
            disabled={!creditsOpen}
            onChange={(event) => setDreamText(event.target.value)}
          />
          <p className="setup-note">{DREAM_IMAGE_UNSAVED_NOTICE}</p>
        </>
      )}
      {creditsOpen ? (
        <button className="gold-btn" type="button" onClick={() => void makeImage()} disabled={loading}>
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
      {notice ? <p className="calm-notice" role="status">{notice}</p> : null}
      {error ? <p className="form-error">{error}</p> : null}
      {emailError ? <p className="form-error" role="status">{emailError}</p> : null}
      {image ? (
        <>
          <img src={image} alt="Dream image" />
          {!stored ? (
            <>
              <button className="gold-btn dream-image-download" type="button" onClick={download}>
                Download Dream Image
              </button>
              {!downloaded ? <p className="setup-note">{DREAM_IMAGE_LEAVE_WARNING}</p> : null}
            </>
          ) : (
            <p>This Dream Image is saved with your dream.</p>
          )}
        </>
      ) : null}
    </div>
  )
}
