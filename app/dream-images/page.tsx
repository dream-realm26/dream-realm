import Link from 'next/link'
import { cookies } from 'next/headers'
import { DreamImageCredits } from '@/components/owner/DreamImageCredits'
import { DreamImageStudio } from '@/components/owner/DreamImageStudio'
import { MemberShell } from '@/components/owner/MemberShell'
import { OwnerHeader } from '@/components/owner/OwnerHeader'
import { OwnerFooter } from '@/components/owner/SiteChrome'
import {
  DREAM_IMAGE_CREDITS_COMING_SOON,
  DREAM_IMAGE_PACKS,
  canBuyDreamImageCredits,
  dreamImageCreditBalanceLabel,
  dreamImageCreditsOpen,
  savesDreamImages,
} from '@/lib/dream-image-credits'
import { pageMetadata } from '@/lib/page-metadata'
import { getCurrentUser } from '@/lib/session'
import { getDreamImageCredits, getOneTimePassBySession, listDreamImages, listDreams } from '@/lib/store'

export const metadata = pageMetadata(
  'Dream Images',
  'Dream Image credit packs are a separate one-time add-on, not part of a monthly or yearly subscription.',
)

export const dynamic = 'force-dynamic'

const PACK_NOTES: Record<string, string> = {
  'pack-5': '80¢ each',
  'pack-12': 'about 67¢ each',
  'pack-30': '50¢ each',
}

export default async function DreamImagesPage() {
  const user = await getCurrentUser()
  const creditsOpen = dreamImageCreditsOpen()
  const credits = user ? await getDreamImageCredits(user.id) : null
  const canBuy = Boolean(user && canBuyDreamImageCredits(user.effectivePlan))
  const sessionId = (await cookies()).get('dream_realm_onetime')?.value
  const oneTimePass = Boolean(sessionId && (await getOneTimePassBySession(sessionId)))
  const savedDreams = user && savesDreamImages(user.effectivePlan) ? await listDreams(user.id) : []
  const savedImages = user && savesDreamImages(user.effectivePlan) ? await listDreamImages(user.id) : []
  const dreamChoices = savedDreams
    .slice()
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
    .map((dream) => ({
      id: dream.id,
      title: dream.title,
      createdAt: dream.createdAt,
      imageDataUrl: savedImages.find((image) => image.dreamId === dream.id)?.imageDataUrl ?? null,
    }))

  const body = (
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
        {creditsOpen && canBuy && credits !== null ? (
          <DreamImageCredits credits={credits} canBuy creditsOpen={creditsOpen} />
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
        {credits !== null ? (
          <p>{dreamImageCreditBalanceLabel(credits)}</p>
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
          signedIn={Boolean(user)}
          savesImages={Boolean(user && savesDreamImages(user.effectivePlan))}
          creditsOpen={creditsOpen}
          dreams={dreamChoices}
          oneTimePass={oneTimePass}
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
  )

  if (user) {
    return <MemberShell active="/dream-images">{body}</MemberShell>
  }

  return (
    <div className="owner-page">
      <OwnerHeader />
      {body}
      <OwnerFooter />
    </div>
  )
}
