'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { canUseFeature, featureUpsell, type FeatureAudience } from '@/lib/features'
import type { SimilarDream } from '@/lib/types'

export function FeatureLock({ feature }: { feature: 'sharePrivately' | 'downloadPdf' | 'patterns' | 'scriptureComparison' | 'prayer' | 'unfoldNote' }) {
  return <p className="feature-upsell">{featureUpsell(feature)}</p>
}

export function SimilarDreamsBox({ items }: { items?: SimilarDream[] | null }) {
  if (!items?.length) return null
  return (
    <section className="reading-extra">
      <div className="section-title">SIMILAR DREAMS IN SCRIPTURE</div>
      <div className="similar-grid">
        {items.slice(0, 3).map((item) => (
          <article className="note-card" key={`${item.reference}-${item.quote}`}>
            <h4>{item.reference}</h4>
            <p className="meaning">“{item.quote}”</p>
            {item.sourceUrl ? (
              <a className="source-link" href={item.sourceUrl} target="_blank" rel="noreferrer">
                Bible Graphe
              </a>
            ) : null}
            <p className="possibilities">{item.connection}</p>
          </article>
        ))}
      </div>
    </section>
  )
}

export function PrayerBox({ prayer }: { prayer?: string | null }) {
  if (!prayer?.trim()) return null
  return (
    <section className="prayer-box">
      <div className="section-title">A PRAYER TO REFLECT ON</div>
      <p>{prayer}</p>
    </section>
  )
}

export function UnfoldNote({
  dreamId,
  initialNote,
  audience,
  onSaved,
}: {
  dreamId: string
  initialNote: string
  audience: FeatureAudience
  onSaved?: (note: string) => void
}) {
  const allowed = canUseFeature(audience, 'unfoldNote')
  const [note, setNote] = useState(initialNote)
  const [message, setMessage] = useState('')
  const [journalMessage, setJournalMessage] = useState('')
  const [journalSaved, setJournalSaved] = useState(false)
  const [busy, setBusy] = useState(false)

  if (!allowed) {
    return (
      <section className="reading-extra no-print">
        <div className="section-title">WHAT CAME OF THIS DREAM?</div>
        <FeatureLock feature="unfoldNote" />
      </section>
    )
  }

  async function save() {
    setBusy(true)
    setMessage('')
    setJournalMessage('')
    setJournalSaved(false)
    try {
      const res = await fetch('/api/dreams', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: dreamId, unfoldNote: note }),
      })
      const data = await res.json()
      if (res.ok) {
        const saved = typeof data.dream?.unfoldNote === 'string' ? data.dream.unfoldNote : note.trim()
        setNote(saved)
        onSaved?.(saved)
        setMessage('Saved.')
      } else {
        setMessage(data.error || 'Could not save the note.')
      }
    } catch {
      setMessage('Could not save the note.')
    } finally {
      setBusy(false)
    }
  }

  async function saveToJournal() {
    setBusy(true)
    setMessage('')
    setJournalMessage('')
    setJournalSaved(false)
    try {
      const res = await fetch('/api/journal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fromDreamId: dreamId, note }),
      })
      const data = await res.json()
      if (res.ok) {
        const saved = typeof data.dream?.unfoldNote === 'string' ? data.dream.unfoldNote : note.trim()
        setNote(saved)
        onSaved?.(saved)
        setJournalSaved(true)
        setJournalMessage('Saved to your Journal.')
      } else {
        setJournalMessage(data.error || 'Could not save this note to your Journal.')
      }
    } catch {
      setJournalMessage('Could not save this note to your Journal.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="reading-extra no-print">
      <div className="section-title">WHAT CAME OF THIS DREAM?</div>
      <textarea
        className="unfold-textarea"
        value={note}
        maxLength={4000}
        onChange={(e) => setNote(e.target.value)}
        placeholder="A private note about what came of this dream..."
        aria-label="What came of this dream"
      />
      <button type="button" className="gold-btn" onClick={() => void save()} disabled={busy}>
        Save
      </button>
      {message ? <p className={message === 'Saved.' ? 'calm-notice' : 'form-error'}>{message}</p> : null}
      <button
        type="button"
        className="unfold-journal"
        onClick={() => void saveToJournal()}
        disabled={busy}
      >
        Save to my Journal
      </button>
      {journalMessage ? (
        journalSaved ? (
          <p className="calm-notice" role="status">
            {journalMessage}{' '}
            <Link href="/journal" className="list-link">
              Open my Journal
            </Link>
          </p>
        ) : (
          <p className="form-error">{journalMessage}</p>
        )
      ) : null}
    </section>
  )
}

export function ReadingActions({
  audience,
  dreamId,
}: {
  audience: FeatureAudience
  dreamId?: string
}) {
  const canShare = canUseFeature(audience, 'sharePrivately')
  const canPdf = canUseFeature(audience, 'downloadPdf')
  const [shareUrl, setShareUrl] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (!canShare || !dreamId) return
    let cancelled = false
    void fetch(`/api/share?dreamId=${encodeURIComponent(dreamId)}`)
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled && typeof data?.url === 'string') setShareUrl(data.url)
      })
      .catch(() => undefined)
    return () => {
      cancelled = true
    }
  }, [canShare, dreamId])

  async function createShare() {
    if (!dreamId) return
    setMessage('')
    const res = await fetch('/api/share', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dreamId }),
    })
    const data = await res.json()
    if (!res.ok) {
      setMessage(data.error || 'Could not create a share link.')
      return
    }
    setShareUrl(data.url)
    try {
      await navigator.clipboard.writeText(data.url)
      setMessage(`Share link copied: ${data.url}`)
    } catch {
      setMessage(data.url)
    }
  }

  async function revokeShare() {
    if (!dreamId) return
    const res = await fetch('/api/share', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dreamId }),
    })
    const data = await res.json()
    if (!res.ok) {
      setMessage(data.error || 'Could not revoke the share link.')
      return
    }
    setShareUrl('')
    setMessage('Share link revoked.')
  }

  return (
    <div className="reading-actions no-print">
      {canShare && dreamId ? (
        <>
          <button type="button" className="outline-btn" onClick={() => void createShare()}>
            Share privately
          </button>
          {shareUrl ? (
            <button type="button" className="outline-btn" onClick={() => void revokeShare()}>
              Revoke share link
            </button>
          ) : null}
        </>
      ) : audience !== 'one-time' && audience !== 'free' ? (
        <span className="feature-upsell">Share privately · {featureUpsell('sharePrivately')}</span>
      ) : null}
      {canPdf && audience !== 'one-time' ? (
        <button type="button" className="outline-btn" onClick={() => window.print()}>
          Download PDF
        </button>
      ) : audience !== 'free' && audience !== 'one-time' ? (
        <span className="feature-upsell">Download PDF · {featureUpsell('downloadPdf')}</span>
      ) : null}
      {message ? (
        <p className={message.startsWith('Share link') ? 'calm-notice' : 'form-error'} role="status">{message}</p>
      ) : null}
    </div>
  )
}
