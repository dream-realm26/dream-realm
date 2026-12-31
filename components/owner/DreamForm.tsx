'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { localToday } from '@/lib/dates'
import { useLocalToday } from '@/lib/use-local-today'
import { MappingProgress } from './MappingProgress'
import { VoiceCaptureButton } from './VoiceCapture'

type Tier = 'free' | 'seeker' | 'disciple' | 'one-time'

const GENERIC_MAPPING_ERROR = 'The mapping could not be completed just now. Please try again in a moment.'

async function readInterpretResponse(res: Response): Promise<{ error?: string; redirect?: string; result?: unknown; dreamDate?: string }> {
  const raw = await res.text()
  if (!raw.trim()) return {}
  try {
    return JSON.parse(raw) as { error?: string; redirect?: string; result?: unknown; dreamDate?: string }
  } catch {
    return {}
  }
}

export function DreamForm({
  tier,
  buttonLabel,
  formClass,
}: {
  tier: Tier
  buttonLabel: string
  formClass?: string
}) {
  const router = useRouter()
  const today = useLocalToday()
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
    if (loading) return
    const text = dream.trim()
    if (!text) {
      setError('Please describe your dream first.')
      return
    }
    const chosenDate = dreamDate || localToday()
    const localMax = localToday()
    if (chosenDate > localMax) {
      setError('The dream date cannot be in the future.')
      return
    }
    setLoading(true)
    setError('')
    let navigated = false
    try {
      const res = await fetch('/api/interpret', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dream: text, tier, dreamDate: chosenDate }),
      })
      const data = await readInterpretResponse(res)
      if (!res.ok) {
        setError(data.error || GENERIC_MAPPING_ERROR)
        return
      }
      if (data.redirect) {
        navigated = true
        router.push(data.redirect)
        return
      }
      if (!data.result) {
        setError(GENERIC_MAPPING_ERROR)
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
      navigated = true
      router.push(tier === 'free' ? '/free/result' : '/one-time/result')
    } catch {
      setError(GENERIC_MAPPING_ERROR)
    } finally {
      if (!navigated) setLoading(false)
    }
  }

  return (
    <>
      {loading ? <MappingProgress /> : null}
      <form
        id="dream-form"
        className={`dream-form ${formClass ?? ''}${loading ? ' dream-form-busy' : ''}`}
        onSubmit={onSubmit}
        aria-busy={loading}
      >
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
            disabled={loading}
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
          disabled={loading}
          onChange={(e) => setDream(e.target.value)}
        />
        <div className="form-disclaimer">
          <strong>Disclaimer</strong>
          This mapping is for reflection only. It is not advice, counseling, or prophecy. Seek prayer and biblical or spiritual counsel. Dream Realm is for adults 18 and older.
        </div>
        <button type="submit" id="submit-btn" className="gold-btn" disabled={loading}>
          {loading ? 'Mapping...' : buttonLabel}
        </button>
        {loading ? (
          <p className="form-status" role="status" aria-live="polite">
            Mapping your dream. This can take a minute.
          </p>
        ) : null}
        {error ? (
          <p className="form-error" role="alert" aria-live="assertive">
            {error}
          </p>
        ) : null}
      </form>
    </>
  )
}
