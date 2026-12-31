'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { localToday } from '@/lib/dates'
import { useLocalToday } from '@/lib/use-local-today'
import { VoiceCaptureButton } from './VoiceCapture'

type Tier = 'free' | 'seeker' | 'disciple' | 'one-time'

export function DreamForm({
  tier,
  checkboxLabel,
  buttonLabel,
  formClass,
}: {
  tier: Tier
  checkboxLabel?: string
  buttonLabel: string
  formClass?: string
}) {
  const router = useRouter()
  const today = useLocalToday()
  const needsAck = Boolean(checkboxLabel)
  const [acked, setAcked] = useState(false)
  const [dream, setDream] = useState('')
  const [dreamDate, setDreamDate] = useState('')
  const [dateTouched, setDateTouched] = useState(false)

  useEffect(() => {
    if (today && !dateTouched) setDreamDate(today)
  }, [today, dateTouched])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (needsAck && !acked) return
    const text = dream.trim()
    if (!text) return
    const chosenDate = dreamDate || localToday()
    const localMax = localToday()
    if (chosenDate > localMax) {
      setError('The dream date cannot be in the future.')
      return
    }
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/interpret', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dream: text, tier, dreamDate: chosenDate }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'The mapping could not be completed just now. Please try again in a moment.')
        return
      }
      if (data.redirect) {
        router.push(data.redirect)
        return
      }
      sessionStorage.setItem(
        'dream-realm-result',
        JSON.stringify({
          dream: text,
          result: data.result,
          dreamDate: data.dreamDate || chosenDate,
          createdAt: new Date().toISOString(),
        }),
      )
      router.push(tier === 'free' ? '/free/result' : '/one-time/result')
    } catch {
      setError('The mapping could not be completed just now. Please try again in a moment.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      {needsAck ? (
        <div className="input-ack">
          <label>
            <input
              type="checkbox"
              id="ack-check"
              checked={acked}
              onChange={(e) => setAcked(e.target.checked)}
            />
            {checkboxLabel}
          </label>
        </div>
      ) : null}

      <form id="dream-form" className={`dream-form ${formClass ?? ''}`} onSubmit={onSubmit}>
        <div className="dream-date-field">
          <label htmlFor="dream-date">Date of dream</label>
          <p className="dream-date-hint" id="dream-date-hint">
            You can set this to an earlier date to back-date a dream.
          </p>
          <input
            id="dream-date"
            className="date-input"
            type="date"
            value={dreamDate}
            max={today || undefined}
            min="1900-01-01"
            aria-describedby="dream-date-hint"
            onChange={(e) => {
              setDateTouched(true)
              setDreamDate(e.target.value || localToday())
            }}
          />
        </div>
        <div className="dream-form-label-row">
          <label htmlFor="dream">Your Dream</label>
          <VoiceCaptureButton
            disabled={loading}
            onInsert={(text) => setDream((current) => (current.trim() ? `${current.trim()} ${text}` : text))}
          />
        </div>
        <textarea
          id="dream"
          name="dream"
          placeholder="Describe your dream here..."
          required
          maxLength={4000}
          value={dream}
          onChange={(e) => setDream(e.target.value)}
        />
        <div className="form-disclaimer">
          <strong>Disclaimer</strong>
          This mapping is for reflection only. It is not advice, counseling, or prophecy. Seek prayer and biblical or spiritual counsel. Dream Realm is for adults 18 and older.
        </div>
        <button type="submit" id="submit-btn" className="gold-btn" disabled={(needsAck && !acked) || loading}>
          {loading ? 'Mapping...' : buttonLabel}
        </button>
      </form>
      {error ? <p className="form-error">{error}</p> : null}
    </>
  )
}
