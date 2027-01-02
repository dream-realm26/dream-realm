import { audienceFromPlan, canUseFeature } from './features'
import { createId } from './ids'
import {
  createTestimony,
  getDream,
  getOpenTestimonyForDream,
  getTestimonyById,
  readingDay,
  setTestimonyStatus,
  withdrawTestimony,
} from './store'
import {
  interpretationExcerpt,
  isDisplayNameChoice,
  isMatchRating,
  publicDisplayName,
  WHAT_HAPPENED_MAX,
  type DisplayNameChoice,
  type MatchRating,
  type TestimonyRecord,
} from './testimonies'
import type { Plan } from './types'

export type TestimonySubmitInput = {
  userId: string
  plan: Plan
  accountName: string
  dreamId: string
  whatHappened: unknown
  matchRating: unknown
  displayChoice: unknown
  consent: unknown
}

export async function submitTestimony(
  input: TestimonySubmitInput,
): Promise<{ ok: true; testimony: TestimonyRecord } | { ok: false; error: string; status: number }> {
  if (!canUseFeature(audienceFromPlan(input.plan), 'publicTestimony')) {
    return { ok: false, error: 'Available on Seeker.', status: 403 }
  }
  if (input.consent !== true) {
    return {
      ok: false,
      error: 'Please confirm that Dream Realm may show this dream and Dream Mapping publicly.',
      status: 400,
    }
  }
  if (!isDisplayNameChoice(input.displayChoice)) {
    return { ok: false, error: 'Please choose a display name.', status: 400 }
  }
  const displayName = publicDisplayName(input.displayChoice, input.accountName)
  if (!displayName) {
    return { ok: false, error: 'Please add a name on the Account page, or choose Anonymous.', status: 400 }
  }
  const whatHappened = typeof input.whatHappened === 'string' ? input.whatHappened.trim() : ''
  if (!whatHappened) {
    return { ok: false, error: 'Please write what happened.', status: 400 }
  }
  if (whatHappened.length > WHAT_HAPPENED_MAX) {
    return { ok: false, error: `Please keep what happened under ${WHAT_HAPPENED_MAX} characters.`, status: 400 }
  }
  const ratingValue = typeof input.matchRating === 'string' ? Number(input.matchRating) : input.matchRating
  if (!isMatchRating(ratingValue)) {
    return { ok: false, error: 'Please choose how closely the Dream Mapping matched what happened.', status: 400 }
  }
  const matchRating: MatchRating = ratingValue

  const dream = await getDream(input.userId, input.dreamId)
  if (!dream) return { ok: false, error: 'That dream could not be found.', status: 404 }

  const existing = await getOpenTestimonyForDream(input.userId, input.dreamId)
  if (existing) {
    return { ok: false, error: 'This mapping is already shared publicly or waiting for review.', status: 409 }
  }

  const now = new Date().toISOString()
  const testimony = await createTestimony({
    id: createId('tst_'),
    userId: input.userId,
    dreamId: dream.id,
    displayName,
    displayChoice: input.displayChoice as DisplayNameChoice,
    dreamText: dream.dreamText,
    interpretationExcerpt: interpretationExcerpt(dream),
    whatHappened,
    matchRating,
    dreamDate: dream.dreamDate,
    readingDate: readingDay(dream),
    status: 'pending',
    consentAt: now,
    createdAt: now,
    updatedAt: now,
    reviewedAt: null,
  })
  return { ok: true, testimony }
}

export async function withdrawMemberTestimony(
  userId: string,
  dreamId: string,
  plan: Plan,
): Promise<{ ok: true } | { ok: false; error: string; status: number }> {
  if (!canUseFeature(audienceFromPlan(plan), 'publicTestimony')) {
    return { ok: false, error: 'Available on Seeker.', status: 403 }
  }
  const withdrawn = await withdrawTestimony(userId, dreamId)
  if (!withdrawn) return { ok: false, error: 'There is no public share to withdraw.', status: 404 }
  return { ok: true }
}

export async function reviewTestimony(
  id: string,
  action: 'approve' | 'reject' | 'unpublish',
): Promise<{ ok: true; testimony: TestimonyRecord } | { ok: false; error: string; status: number }> {
  const current = await getTestimonyById(id)
  if (!current) return { ok: false, error: 'That testimony could not be found.', status: 404 }

  if (action === 'approve') {
    if (current.status !== 'pending' && current.status !== 'unpublished') {
      return { ok: false, error: 'Only a pending or unpublished testimony can be approved.', status: 400 }
    }
    const testimony = await setTestimonyStatus(id, 'approved')
    if (!testimony) return { ok: false, error: 'That testimony could not be found.', status: 404 }
    return { ok: true, testimony }
  }

  if (action === 'reject') {
    if (current.status !== 'pending') {
      return { ok: false, error: 'Only a pending testimony can be rejected.', status: 400 }
    }
    const testimony = await setTestimonyStatus(id, 'rejected')
    if (!testimony) return { ok: false, error: 'That testimony could not be found.', status: 404 }
    return { ok: true, testimony }
  }

  if (current.status !== 'approved') {
    return { ok: false, error: 'Only a published testimony can be unpublished.', status: 400 }
  }
  const testimony = await setTestimonyStatus(id, 'unpublished')
  if (!testimony) return { ok: false, error: 'That testimony could not be found.', status: 404 }
  return { ok: true, testimony }
}
