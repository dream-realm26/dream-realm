'use client'

import { useEffect, useState } from 'react'
import { canUseFeature, featureUpsell, type FeatureAudience } from '@/lib/features'
import { formatDay } from '@/lib/format'
import { storyShareMailto, type DisplayNameChoice } from '@/lib/testimonies'

type OpenTestimony = { id: string; status: string; displayName: string }

export function UnfoldedStory({
  dreamId,
  unfoldNote,
  dreamText,
  interpretationExcerpt,
  dreamDate,
  readingDate,
  accountName,
  audience,
}: {
  dreamId: string
  unfoldNote: string
  dreamText: string
  interpretationExcerpt: string
  dreamDate: string
  readingDate: string
  accountName: string
  audience: FeatureAudience
}) {
  const filled = Boolean(unfoldNote.trim())
  const canTestify = canUseFeature(audience, 'publicTestimony')
  const canShareStory = canUseFeature(audience, 'sharePrivately')
  const [open, setOpen] = useState(false)
  const [whatHappened, setWhatHappened] = useState(unfoldNote)
  const [displayChoice, setDisplayChoice] = useState<DisplayNameChoice>('anonymous')
  const [consent, setConsent] = useState(false)
  const [testimony, setTestimony] = useState<OpenTestimony | null>(null)
  const [shareUrl, setShareUrl] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    setWhatHappened(unfoldNote)
  }, [unfoldNote])

  useEffect(() => {
    if (!filled || !canTestify) return
    let cancelled = false
    void fetch(`/api/testimonies?dreamId=${encodeURIComponent(dreamId)}`)
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled && data.testimony) setTestimony(data.testimony)
      })
      .catch(() => undefined)
    return () => {
      cancelled = true
    }
  }, [dreamId, filled, canTestify])

  if (!filled) return null

  const firstName = accountName.trim().split(/\s+/).filter(Boolean)[0] ?? ''
  const initials = accountName
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0]?.toUpperCase())
    .filter(Boolean)
    .join('.')

  async function submitTestimony() {
    setBusy(true)
    setMessage('')
    try {
      const res = await fetch('/api/testimonies', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dreamId, whatHappened, displayChoice, consent }),
      })
      const data = await res.json()
      if (!res.ok) {
        setMessage(data.error || 'This story could not be shared publicly.')
        return
      }
      setTestimony(data.testimony)
      setOpen(false)
      setConsent(false)
      setMessage('Saved as pending. It stays private until it is reviewed.')
    } catch {
      setMessage('This story could not be shared publicly.')
    } finally {
      setBusy(false)
    }
  }

  async function withdraw() {
    setBusy(true)
    setMessage('')
    try {
      const res = await fetch('/api/testimonies', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dreamId }),
      })
      const data = await res.json()
      if (!res.ok) {
        setMessage(data.error || 'This public share could not be withdrawn.')
        return
      }
      setTestimony(null)
      setMessage('Withdrawn. This story is no longer in public view.')
    } catch {
      setMessage('This public share could not be withdrawn.')
    } finally {
      setBusy(false)
    }
  }

  async function ensureShareUrl(): Promise<string | null> {
    const res = await fetch('/api/share', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dreamId }),
    })
    const data = await res.json()
    if (!res.ok) {
      setMessage(data.error || 'Could not create a share link.')
      return null
    }
    setShareUrl(data.url)
    return data.url as string
  }

  async function shareByEmail() {
    setMessage('')
    const url = shareUrl || (await ensureShareUrl())
    if (!url) return
    window.location.href = storyShareMailto(url)
  }

  async function copyLink() {
    setMessage('')
    const url = shareUrl || (await ensureShareUrl())
    if (!url) return
    try {
      await navigator.clipboard.writeText(url)
      setMessage('Share link copied.')
    } catch {
      setMessage(url)
    }
  }

  return (
    <section className="reading-extra no-print unfolded-story">
      <div className="section-title">SHARE THIS STORY</div>
      <p className="share-story-intro">Send it to someone privately, or share it publicly with others.</p>

      {canShareStory ? (
        <div className="share-story-group">
          <div className="share-story-subhead">Send to someone</div>
          <div className="story-email-share">
            <button type="button" className="outline-btn" onClick={() => void shareByEmail()}>
              Share
            </button>
            <button type="button" className="outline-btn" onClick={() => void copyLink()}>
              Copy link
            </button>
          </div>
        </div>
      ) : audience !== 'free' && audience !== 'one-time' ? (
        <div className="share-story-group">
          <div className="share-story-subhead">Send to someone</div>
          <p className="feature-upsell">{featureUpsell('sharePrivately')}</p>
        </div>
      ) : null}

      {canTestify ? (
        <div className="share-story-group">
          <div className="share-story-subhead">Share publicly</div>
          {testimony ? (
            <div className="testimony-status">
              <p className="calm-notice" role="status">
                {testimony.status === 'approved' ? 'Published' : 'Pending review'} as {testimony.displayName}.
              </p>
              <button type="button" className="outline-btn" onClick={() => void withdraw()} disabled={busy}>
                Withdraw
              </button>
            </div>
          ) : (
            <>
              <button
                type="button"
                className="gold-btn"
                onClick={() => setOpen((value) => !value)}
                aria-expanded={open}
              >
                Share publicly
              </button>
              <p className="share-public-note">It will be visible to others.</p>
              {open ? (
                <div className="testimony-review">
                  <p>This is what would be shown if the story is approved.</p>
                  <div className="section-title">YOUR DREAM</div>
                  <p className="dream-text-plain">{dreamText}</p>
                  <div className="section-title">FROM THE MAPPING</div>
                  <p>{interpretationExcerpt}</p>
                  <label htmlFor="testimony-happened">What actually happened</label>
                  <textarea
                    id="testimony-happened"
                    className="unfold-textarea"
                    value={whatHappened}
                    maxLength={4000}
                    onChange={(e) => setWhatHappened(e.target.value)}
                  />
                  <p className="footer-note">
                    {formatDay(dreamDate)} · Mapping {formatDay(readingDate)}
                  </p>
                  <fieldset className="testimony-names">
                    <legend>Display name</legend>
                    <label>
                      <input
                        type="radio"
                        name="display-name"
                        checked={displayChoice === 'first'}
                        onChange={() => setDisplayChoice('first')}
                        disabled={!firstName}
                      />
                      First name{firstName ? ` (${firstName})` : ''}
                    </label>
                    <label>
                      <input
                        type="radio"
                        name="display-name"
                        checked={displayChoice === 'initials'}
                        onChange={() => setDisplayChoice('initials')}
                        disabled={!initials}
                      />
                      Initials{initials ? ` (${initials}.)` : ''}
                    </label>
                    <label>
                      <input
                        type="radio"
                        name="display-name"
                        checked={displayChoice === 'anonymous'}
                        onChange={() => setDisplayChoice('anonymous')}
                      />
                      Anonymous
                    </label>
                  </fieldset>
                  <label className="account-opt-in">
                    <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
                    I allow Dream Realm to show this story publicly and to use it in emails or newsletters.
                  </label>
                  <button
                    type="button"
                    className="gold-btn"
                    onClick={() => void submitTestimony()}
                    disabled={busy || !consent || !whatHappened.trim()}
                  >
                    Submit for review
                  </button>
                </div>
              ) : null}
            </>
          )}
        </div>
      ) : (
        <div className="share-story-group">
          <div className="share-story-subhead">Share publicly</div>
          <p className="feature-upsell">{featureUpsell('publicTestimony')}</p>
        </div>
      )}
      {message ? <p className="calm-notice" role="status">{message}</p> : null}
    </section>
  )
}

export function UnfoldedNoteView({ note }: { note?: string | null }) {
  if (!note?.trim()) return null
  return (
    <section className="reading-extra">
      <div className="section-title">WHAT ACTUALLY HAPPENED</div>
      <p className="interpretation">{note}</p>
    </section>
  )
}
