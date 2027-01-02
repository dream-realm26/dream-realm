import Link from 'next/link'
import { dreamImageCreditBalanceLabel } from '@/lib/dream-image-credits'

export function DreamImageCreditNote({
  credits,
  plan,
}: {
  credits?: number
  plan?: 'seeker' | 'disciple' | 'none' | string
}) {
  const subscription =
    plan === 'seeker'
      ? 'the Seeker subscription'
      : plan === 'disciple'
        ? 'the Disciple subscription'
        : 'the Seeker or Disciple subscription'

  return (
    <div className="dream-image-credit-note">
      <p>
        Dream Images are a separate one-time add-on, not included in {subscription}. Packs: 5 for $4 · 12 for $8 · 30 for $15.
        {typeof credits === 'number' ? ` ${dreamImageCreditBalanceLabel(credits)}` : ''}
      </p>
      <p>
        {plan === 'disciple'
          ? 'Disciple images are saved with your dreams.'
          : 'Seeker images are saved with your dreams.'}
      </p>
      <p>
        <Link href="/dream-images" className="list-link">See Dream Image pricing</Link>
      </p>
    </div>
  )
}
