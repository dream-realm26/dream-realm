'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { DreamImageCredits } from './DreamImageCredits'
import { DreamImageStudio } from './DreamImageStudio'
import { PublicMemberFrame } from './PublicMemberFrame'
import {
  DREAM_IMAGE_CREDITS_COMING_SOON,
  DREAM_IMAGE_PACKS,
  canBuyDreamImageCredits,
  dreamImageCreditBalanceLabel,
} from '@/lib/dream-image-credits'
import type { Plan } from '@/lib/types'

const PACK_NOTES: Record<string, string> = {
  'pack-5': '80¢ each',
  'pack-12': 'about 67¢ each',
  'pack-30': '50¢ each',
}

type LiveState = {
  signedIn: boolean
  creditsLeft: number | null
  savesImages: boolean
  plan: Plan
  oneTimePass: boolean
  dreams: Array<{ id: string; title: string; createdAt: string; imageDataUrl: string | null }>
}

export function DreamImagesLive({ creditsOpen }: { creditsOpen: boolean }) {
  const [live, setLive] = useState<LiveState>({
    signedIn: false,
    creditsLeft: null,
    savesImages: false,
    plan: 'none',
    oneTimePass: false,
    dreams: [],
  })

  useEffect(() => {
    void fetch('/api/dream-image')
      .then((res) => res.json())
      .then((data: {
        signedIn?: boolean
        creditsLeft?: number
        savesImages?: boolean
        plan?: Plan
        oneTimePass?: boolean
        dreams?: LiveState['dreams']
      }) => {
        setLive({
          signedIn: Boolean(data.signedIn),
          creditsLeft: data.signedIn ? Number(data.creditsLeft ?? 0) : null,
          savesImages: Boolean(data.savesImages),
          plan: data.plan ?? 'none',
          oneTimePass: Boolean(data.oneTimePass),
          dreams: data.dreams ?? [],
        })
      })
      .catch(() => undefined)
  }, [])

  const canBuy = live.signedIn && canBuyDreamImageCredits(live.plan)

  return (
    <PublicMemberFrame active="/dream-images">
      <article className="dream-images-doc">
        <p className="dream-images-kicker">Coming soon</p>
        <h1>Dream Images</h1>
        <p className="dream-images-lead">
          A Dream Image is an artistic picture inspired by your dream. It is a picture to look at and
          reflect on. It is not a prophetic picture, and it is not a literal depiction of what the dream means.
        </p>

        <section>
          <h2>A separate one-time purchase</h2>
          <p>
            Image credits are a separate add-on. They are not included in the Free plan, and they are
            not part of the Seeker or Disciple monthly or yearly subscription. A pack is charged once,
            when you buy it. It never renews automatically.
          </p>
          <p>One credit equals one Dream Image. Credits do not expire.</p>
        </section>

        <section>
          <h2>Credit packs</h2>
          <div className="dream-image-pack-grid">
            {DREAM_IMAGE_PACKS.map((pack) => (
              <div className="dream-image-pack-card" key={pack.id}>
                <h3>{pack.credits} images</h3>
                <p className="dream-image-pack-price">${(pack.amountCents / 100).toFixed(0)}</p>
                <p>{PACK_NOTES[pack.id]}</p>
                <p className="dream-image-pack-credit">One credit makes one image.</p>
                {creditsOpen ? null : (
                  <button type="button" className="outline-btn" disabled aria-disabled="true">
                    {DREAM_IMAGE_CREDITS_COMING_SOON}
                  </button>
                )}
              </div>
            ))}
          </div>
          {creditsOpen && canBuy && live.creditsLeft !== null ? (
            <DreamImageCredits credits={live.creditsLeft} canBuy creditsOpen={creditsOpen} />
          ) : null}
          {!creditsOpen ? (
            <p className="dream-images-soon">Buy buttons stay Coming soon until Dream Images are turned on.</p>
          ) : null}
        </section>

        <section>
          <h2>Who can buy</h2>
          <p>
            All members can buy a pack: Free, Seeker, and Disciple. A one-time report buyer can add
            Dream Images at checkout.
          </p>
        </section>

        <section>
          <h2>How images are kept</h2>
          <p>
            Seeker and Disciple images are saved with your dreams. Free and one-time images are emailed
            to you and are not stored on the site.
          </p>
        </section>

        <section>
          <h2>Your credits</h2>
          {live.creditsLeft !== null ? (
            <p>{dreamImageCreditBalanceLabel(live.creditsLeft)}</p>
          ) : (
            <p>
              <Link href="/sign-in?next=/dream-images" className="list-link">Sign in</Link>
              {' '}to see your Dream Image credit balance.
            </p>
          )}
        </section>

        <section>
          <h2>Create a Dream Image</h2>
          <DreamImageStudio
            signedIn={live.signedIn}
            savesImages={live.savesImages}
            creditsOpen={creditsOpen}
            dreams={live.dreams}
            oneTimePass={live.oneTimePass}
          />
        </section>

        <section>
          <h2>Common questions</h2>
          <h3>Is this part of my subscription?</h3>
          <p>No. Dream Images are a separate one-time purchase.</p>
          <h3>Will I be charged again?</h3>
          <p>No. You are charged only when you buy another pack.</p>
        </section>
      </article>
    </PublicMemberFrame>
  )
}
