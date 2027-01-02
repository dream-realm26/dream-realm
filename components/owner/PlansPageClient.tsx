'use client'

import { useSearchParams } from 'next/navigation'
import { Page2Plans } from './Page2Plans'
import { PublicMemberFrame } from './PublicMemberFrame'
import { TesterCodeBox } from './TesterCodeBox'
import { useEffect, useState } from 'react'

export function PlansPageClient({
  paymentsReady,
  creditsOpen,
}: {
  paymentsReady: boolean
  creditsOpen: boolean
}) {
  const params = useSearchParams()
  const upgrade = params.get('upgrade')
  const upgradeNote =
    upgrade === 'disciple'
      ? 'The Disciple Account is required for that page. Choose Disciple to upgrade.'
      : upgrade === 'seeker'
        ? 'Seeker Access is required for that page. Choose Seeker or Disciple to continue.'
        : ''
  const [signedIn, setSignedIn] = useState(false)
  const [testerActive, setTesterActive] = useState(false)

  useEffect(() => {
    void fetch('/api/me')
      .then((res) => res.json())
      .then((data: { signedIn?: boolean; testerAccessEndsAt?: string | null }) => {
        setSignedIn(Boolean(data.signedIn))
        setTesterActive(Boolean(data.testerAccessEndsAt))
      })
      .catch(() => undefined)
  }, [])

  return (
    <PublicMemberFrame active="/page2">
      <div className="page2-verse">“Do not interpretations belong to God?” — Genesis 40:8</div>
      <section className="page2-hero">
        <div className="page2-hero-content">
          <h1>Biblical Dream Mapping</h1>
          <p className="page2-subtitle">Hebrew & Greek word-based insights grounded in Scripture</p>
        </div>
      </section>
      {upgradeNote ? <p className="setup-note">{upgradeNote}</p> : null}
      <TesterCodeBox signedIn={signedIn} testerActive={testerActive} />
      <Page2Plans paymentsReady={paymentsReady} creditsOpen={creditsOpen} />
    </PublicMemberFrame>
  )
}
