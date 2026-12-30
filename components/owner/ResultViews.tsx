'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { formatDate, formatDay, highlightDream } from '@/lib/format'
import type { DiscipleResult, DreamRecord, FreeResult, SeekerResult } from '@/lib/types'

export function FreeResultView({
  dream,
  result,
  dreamDate,
}: {
  dream: string
  result: FreeResult
  dreamDate?: string
}) {
  return (
    <div className="free-result-wrap">
      <div className="free-kicker">✦ FREE INTERPRETATION ✦</div>
      <h1>{result.title}</h1>
      {dreamDate ? <p className="dreamed-on">Dreamed on {formatDay(dreamDate)}</p> : null}
      <div className="free-section-title">YOUR DREAM</div>
      <p className="dream-text-plain">{dream}</p>
      <div className="free-section-title">KEY SYMBOLS</div>
      <div className="free-symbols">
        {result.symbols.map((symbol) => (
          <div className="free-symbol" key={symbol.name}>
            <strong>{symbol.name}</strong>
            {symbol.meaning}
          </div>
        ))}
      </div>
      <div className="upgrade-note">
        Free view gives a short overview and basic symbols. For Strong’s numbers, more possibilities, and saved history, see{' '}
        <Link href="/page2" className="list-link">Seeker Access</Link>. For full Hebrew & Greek studies, see{' '}
        <Link href="/page2" className="list-link">Disciple</Link>.
      </div>
      <p className="footer-note">
        This free interpretation is not saved. Copy it if you wish to keep it. For study and reflection only.
      </p>
    </div>
  )
}

function DreamText({ text, words }: { text: string; words: string[] }) {
  return (
    <p className="dream-text">
      {highlightDream(text, words).map((part, i) =>
        part.highlight ? (
          <span className="highlight" key={i}>
            {part.text}
          </span>
        ) : (
          <span key={i}>{part.text}</span>
        ),
      )}
    </p>
  )
}

export function SeekerResultView({ dream }: { dream: DreamRecord }) {
  const result = dream.result as SeekerResult
  return (
    <>
      <div className="result-header">✦ SEEKER INTERPRETATION ✦</div>
      <h2 className="result-title">Interpretation: {dream.title}</h2>
      <div className="meta">
        Dreamed on {formatDay(dream.dreamDate)} &nbsp;|&nbsp; Interpreted on {formatDate(dream.createdAt)} &nbsp;|&nbsp; Seeker Access
      </div>
      <div className="section-title">THE DREAM</div>
      <DreamText text={dream.dreamText} words={result.highlightWords} />
      <div className="section-title">OVERVIEW</div>
      <p className="interpretation">{result.overview}</p>
      <div className="section-title">✦ SYMBOL NOTES ✦</div>
      <div className="notes-grid">
        {result.symbols.map((symbol) => (
          <div className="note-card" key={symbol.name}>
            <h4>{symbol.name.toUpperCase()}</h4>
            <div className="lang">
              {symbol.language}: {symbol.originalWord} ({symbol.transliteration})
            </div>
            <div className="strong">Strong’s: {symbol.strongs}</div>
            <div className="meaning">{symbol.meaning}</div>
            <div className="possibilities">Possibilities: {symbol.possibilities}</div>
          </div>
        ))}
      </div>
      <div className="upgrade-note">
        Seeker view shows Strong’s numbers and short possibilities. For full Hebrew & Greek studies, multiple Scripture references, and reflection points, see the Disciple Account.
      </div>
      <p className="footer-note">Strong’s numbers from the Hebrew and Greek originals. For study and reflection only.</p>
    </>
  )
}

export function DiscipleResultView({
  dreamText,
  result,
  createdAt,
  dreamDate,
  oneTime,
  dreamId,
  imagesLeft,
  imageLimit,
  existingImage,
}: {
  dreamText: string
  result: DiscipleResult
  createdAt: string
  dreamDate?: string
  oneTime?: boolean
  dreamId?: string
  imagesLeft?: number
  imageLimit?: number
  existingImage?: string | null
}) {
  const monthlyLimit = imageLimit ?? 10
  const [image, setImage] = useState(existingImage ?? null)
  const [left, setLeft] = useState(imagesLeft ?? 0)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function makeImage() {
    if (!dreamId) return
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/dream-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dreamId }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'The dream image could not be created just now.')
        return
      }
      setImage(data.imageDataUrl)
      setLeft(data.imagesLeft)
    } catch {
      setError('The dream image could not be created just now.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <div className="result-header">✦ DREAM INTERPRETATION RESULT ✦</div>
      <h2 className="result-title">Interpretation: {result.title}</h2>
      <div className="meta">
        {dreamDate ? <>Dreamed on {formatDay(dreamDate)} &nbsp;|&nbsp; </> : null}
        Interpreted on {formatDate(createdAt)} &nbsp;|&nbsp; Scripture Anchor: {result.scriptureAnchor}
      </div>
      <div className="section-title">THE DREAM</div>
      <DreamText text={dreamText} words={result.highlightWords} />
      <div className="section-title">INTERPRETATION</div>
      <p className="interpretation">{result.interpretation}</p>
      <div className="section-title">✦ ORIGINAL LANGUAGE NOTES ✦</div>
      <div className="notes-grid">
        {result.symbols.map((symbol) => (
          <div className="note-card" key={symbol.name}>
            <h4>{symbol.name.toUpperCase()}</h4>
            <div className="lang">
              {symbol.language}: {symbol.originalWord} ({symbol.transliteration})
            </div>
            <div className="strong">Strong’s: {symbol.strongs}</div>
            <div className="meaning">{symbol.meaning}</div>
            <ul className="scripture-list">
              {symbol.scriptures.map((item) => (
                <li key={item.reference}>
                  <strong>{item.reference}</strong> — {item.quote}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      {!oneTime && dreamId ? (
        <div className="dream-image-box">
          <button className="gold-btn" type="button" onClick={makeImage} disabled={loading || left <= 0}>
            {loading ? 'Creating Dream Image...' : 'Create Dream Image'}
          </button>
          <p className="footer-note">{left} of {monthlyLimit} Dream Images left this month.</p>
          {error ? <p className="form-error">{error}</p> : null}
          {image ? <img src={image} alt="Dream image" /> : null}
        </div>
      ) : null}
      {oneTime ? (
        <p className="footer-note">
          Copy your report now if you want to keep it. It is not saved to an account. If you want to save reports on this website,{' '}
          <Link href="/sign-up" className="list-link">sign up for the Disciple Account</Link>.
        </p>
      ) : (
        <p className="footer-note">
          Strong’s numbers from the Hebrew and Greek originals. Interpretations are spiritual and symbolic, not exhaustive.
        </p>
      )}
    </>
  )
}

export function StoredResultLoader({ kind }: { kind: 'free' | 'one-time' }) {
  const [payload, setPayload] = useState<{
    dream: string
    result: FreeResult | DiscipleResult
    dreamDate?: string
    createdAt: string
  } | null>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const raw = sessionStorage.getItem('dream-realm-result')
    if (raw) {
      try {
        setPayload(JSON.parse(raw))
      } catch {
        setPayload(null)
      }
    }
    setReady(true)
  }, [])

  if (!ready) return null

  if (!payload) {
    const startHref = kind === 'free' ? '/free' : '/one-time'
    return (
      <div className="owner-container">
        <p className="setup-note">No interpretation is ready to show. Please enter a dream first.</p>
        <p className="result-empty-actions">
          <Link href={startHref} className="list-link">Start a new interpretation</Link>
          <Link href="/page2" className="list-link">View plans</Link>
        </p>
      </div>
    )
  }

  if (kind === 'free') {
    return <FreeResultView dream={payload.dream} result={payload.result as FreeResult} dreamDate={payload.dreamDate} />
  }

  return (
    <div className="owner-container wide">
      <DiscipleResultView
        dreamText={payload.dream}
        result={payload.result as DiscipleResult}
        createdAt={payload.createdAt}
        dreamDate={payload.dreamDate}
        oneTime
      />
    </div>
  )
}
