'use client'

import { useEffect, useState } from 'react'

export const MAPPING_PROGRESS_LINES = [
  'Studying your dream…',
  'Looking up Hebrew and Greek words…',
  'Writing your story…',
  'Preparing your Dream Mapping…',
] as const

export function MappingProgress() {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % MAPPING_PROGRESS_LINES.length)
    }, 2800)
    return () => window.clearInterval(timer)
  }, [])

  return (
    <div className="mapping-progress" role="status" aria-live="polite" aria-busy="true">
      <div className="mapping-progress-orb" aria-hidden="true" />
      <p className="mapping-progress-kicker">Dream Mapping</p>
      <p className="mapping-progress-line">{MAPPING_PROGRESS_LINES[index]}</p>
      <p className="mapping-progress-note">This can take a minute. Please keep this page open.</p>
    </div>
  )
}
