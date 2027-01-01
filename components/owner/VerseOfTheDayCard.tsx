'use client'

import { useEffect, useState } from 'react'
import { localToday } from '@/lib/dates'
import { localVerseForDay, type DailyVerse } from '@/lib/verse-of-the-day'

export function VerseOfTheDayCard() {
  const [verse, setVerse] = useState<DailyVerse | null>(null)

  useEffect(() => {
    const day = localToday()
    setVerse(localVerseForDay(day))
    let cancelled = false
    void fetch(`/api/verse-of-the-day?date=${encodeURIComponent(day)}`)
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled && data?.text && data?.ref) {
          setVerse({ text: data.text, ref: data.ref, date: data.date || day, source: data.source || 'local' })
        }
      })
      .catch(() => undefined)
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <div className="card" style={{ gridColumn: '1 / -1', textAlign: 'left' }}>
      <div className="label" style={{ marginBottom: '0.4rem' }}>Verse of the Day</div>
      <div style={{ fontSize: '0.95rem', lineHeight: 1.5 }}>{verse?.text ?? 'Loading today’s verse…'}</div>
      {verse ? <div style={{ fontSize: '0.8rem', color: 'var(--gold)', marginTop: '0.3rem' }}>{verse.ref}</div> : null}
    </div>
  )
}
