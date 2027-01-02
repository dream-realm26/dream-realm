import { readFileSync } from 'node:fs'
import { createId } from '../lib/ids.ts'
import { audienceFromPlan, canUseFeature } from '../lib/features.ts'
import {
  BANNED_DIRECTIVE_PHRASES,
  BANNED_PHRASE_VARIANTS,
} from '../lib/interpretation-style.ts'
import {
  createUser,
  listApprovedTestimonies,
  listTestimoniesForUser,
  saveDream,
  updateDreamUnfoldNote,
  updateUser,
  withdrawTestimony,
} from '../lib/store.ts'
import { reviewTestimony, submitTestimony, withdrawMemberTestimony } from '../lib/testimony-actions.ts'
import {
  canMemberUnpublish,
  memberTestimonyStatusLabel,
  publicDisplayName,
  storyShareMailto,
} from '../lib/testimonies.ts'
import type { DreamRecord } from '../lib/types.ts'

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL is required')
}

if (canUseFeature(audienceFromPlan('none'), 'publicTestimony')) {
  throw new Error('Free accounts must not offer public testimonies')
}
if (!canUseFeature(audienceFromPlan('seeker'), 'publicTestimony')) {
  throw new Error('Seeker accounts should be able to offer a testimony')
}
if (canUseFeature(audienceFromPlan('seeker'), 'sharePrivately')) {
  throw new Error('Seeker accounts must not get private story sharing')
}
if (!canUseFeature(audienceFromPlan('disciple'), 'sharePrivately')) {
  throw new Error('Disciple accounts should be able to share a story privately')
}

if (publicDisplayName('first', 'Jane Marie Doe') !== 'Jane') {
  throw new Error('First-name display should use only the first name')
}
if (publicDisplayName('initials', 'Jane Marie Doe') !== 'J.M.D.') {
  throw new Error('Initials display should not use the full name')
}
if (publicDisplayName('anonymous', 'Jane Marie Doe') !== 'Anonymous') {
  throw new Error('Anonymous display failed')
}

const mailto = storyShareMailto('https://example.com/share/abc')
if (!mailto.startsWith('mailto:?subject=')) throw new Error('Story share should open a mailto link')
if (!decodeURIComponent(mailto).includes('A dream I wanted to share with you')) {
  throw new Error('Story share subject is missing')
}
if (!decodeURIComponent(mailto).includes('https://example.com/share/abc')) {
  throw new Error('Story share body is missing the private link')
}

async function makeMember(plan: 'none' | 'seeker' | 'disciple', name = 'Jane Marie Doe') {
  const user = await createUser({
    email: `story-${createId()}@example.com`,
    name,
    passwordHash: 'hash',
  })
  if (plan !== 'none') await updateUser(user.id, { plan })
  return { ...user, plan }
}

async function makeDream(userId: string, unfoldNote = ''): Promise<DreamRecord> {
  const dream: DreamRecord = {
    id: createId('drm_'),
    userId,
    title: 'A quiet river',
    dreamText: 'I stood beside a quiet river.',
    tier: 'seeker',
    result: {
      tier: 'seeker',
      title: 'A quiet river',
      overview: 'This may suggest a time of waiting beside still water.',
      highlightWords: ['river'],
      symbols: [],
      similarDreams: [],
      prayer: null,
    },
    dreamDate: '2026-12-20',
    unfoldNote,
    createdAt: '2026-12-21T12:00:00.000Z',
  }
  await saveDream(dream)
  if (unfoldNote) await updateDreamUnfoldNote(userId, dream.id, unfoldNote)
  return dream
}

const seeker = await makeMember('seeker')
const dream = await makeDream(seeker.id, 'A conversation opened the next morning.')

const noConsent = await submitTestimony({
  userId: seeker.id,
  plan: 'seeker',
  accountName: seeker.name,
  dreamId: dream.id,
  whatHappened: dream.unfoldNote,
  matchRating: 4,
  displayChoice: 'anonymous',
  consent: false,
})
if (noConsent.ok) throw new Error('A testimony was saved without consent')

const free = await makeMember('none')
const freeDream = await makeDream(free.id, 'Something happened.')
const gated = await submitTestimony({
  userId: free.id,
  plan: 'none',
  accountName: free.name,
  dreamId: freeDream.id,
  whatHappened: 'Something happened.',
  matchRating: 3,
  displayChoice: 'anonymous',
  consent: true,
})
if (gated.ok) throw new Error('A free account submitted a testimony')

const emptyHappened = await submitTestimony({
  userId: seeker.id,
  plan: 'seeker',
  accountName: seeker.name,
  dreamId: dream.id,
  whatHappened: '   ',
  matchRating: 4,
  displayChoice: 'anonymous',
  consent: true,
})
if (emptyHappened.ok) throw new Error('A testimony was saved without what happened')

const noRating = await submitTestimony({
  userId: seeker.id,
  plan: 'seeker',
  accountName: seeker.name,
  dreamId: dream.id,
  whatHappened: 'A conversation opened the next morning.',
  displayChoice: 'anonymous',
  consent: true,
  matchRating: null,
})
if (noRating.ok) throw new Error('A testimony was saved without a match rating')

const submitted = await submitTestimony({
  userId: seeker.id,
  plan: 'seeker',
  accountName: seeker.name,
  dreamId: dream.id,
  whatHappened: 'A conversation opened the next morning.',
  matchRating: 4,
  displayChoice: 'first',
  consent: true,
})
if (!submitted.ok) throw new Error(`Submit failed: ${submitted.error}`)
if (submitted.testimony.status !== 'pending') throw new Error('A new testimony should stay pending')
if (submitted.testimony.matchRating !== 4) throw new Error('Match rating was not stored')
if (submitted.testimony.displayName !== 'Jane') throw new Error('Public display name leaked more than the first name')
if ((await listApprovedTestimonies()).some((item) => item.id === submitted.testimony.id)) {
  throw new Error('A pending testimony appeared in the public list')
}

const approved = await reviewTestimony(submitted.testimony.id, 'approve')
if (!approved.ok || approved.testimony.status !== 'approved') {
  throw new Error('Owner approve failed')
}
if (!(await listApprovedTestimonies()).some((item) => item.id === submitted.testimony.id)) {
  throw new Error('An approved testimony was missing from the public list')
}

const unpublished = await reviewTestimony(submitted.testimony.id, 'unpublish')
if (!unpublished.ok || unpublished.testimony.status !== 'unpublished') {
  throw new Error('Owner unpublish failed')
}
if ((await listApprovedTestimonies()).some((item) => item.id === submitted.testimony.id)) {
  throw new Error('An unpublished testimony stayed in public view')
}

const again = await submitTestimony({
  userId: seeker.id,
  plan: 'seeker',
  accountName: seeker.name,
  dreamId: dream.id,
  whatHappened: 'A conversation opened the next morning.',
  matchRating: 5,
  displayChoice: 'initials',
  consent: true,
})
if (!again.ok) throw new Error(`Resubmit failed: ${again.error}`)
const withdrawn = await withdrawMemberTestimony(seeker.id, dream.id, 'seeker')
if (!withdrawn.ok) throw new Error(`Withdraw failed: ${withdrawn.error}`)
if ((await listApprovedTestimonies()).some((item) => item.dreamId === dream.id)) {
  throw new Error('A withdrawn testimony stayed in public view')
}

if (memberTestimonyStatusLabel('pending') !== 'Waiting for review') {
  throw new Error('Pending status label is wrong')
}
if (memberTestimonyStatusLabel('approved') !== 'Published') {
  throw new Error('Published status label is wrong')
}
if (memberTestimonyStatusLabel('unpublished') !== 'Unpublished by owner') {
  throw new Error('Unpublished status label is wrong')
}
if (memberTestimonyStatusLabel('withdrawn') !== 'Withdrawn') {
  throw new Error('Withdrawn status label is wrong')
}
if (memberTestimonyStatusLabel('rejected') !== 'Not approved') {
  throw new Error('Rejected status label is wrong')
}
if (!canMemberUnpublish('approved') || !canMemberUnpublish('pending')) {
  throw new Error('Published and waiting dreams should be unpublishable')
}
if (canMemberUnpublish('withdrawn') || canMemberUnpublish('rejected') || canMemberUnpublish('unpublished')) {
  throw new Error('Closed dreams should not show the unpublish button')
}

const owner = await makeMember('seeker', 'Owner Member')
const ownerDream = await makeDream(owner.id, 'A door opened the next day.')
const ownerSubmit = await submitTestimony({
  userId: owner.id,
  plan: 'seeker',
  accountName: owner.name,
  dreamId: ownerDream.id,
  whatHappened: 'A door opened the next day.',
  matchRating: 4,
  displayChoice: 'anonymous',
  consent: true,
})
if (!ownerSubmit.ok) throw new Error(`Owner submit failed: ${ownerSubmit.error}`)
const ownerApproved = await reviewTestimony(ownerSubmit.testimony.id, 'approve')
if (!ownerApproved.ok) throw new Error('Owner approve failed')

const stranger = await makeMember('seeker', 'Other Member')
const strangerWithdraw = await withdrawMemberTestimony(stranger.id, ownerDream.id, 'seeker')
if (strangerWithdraw.ok) throw new Error('Another member withdrew a story they do not own')
if (await withdrawTestimony(stranger.id, ownerDream.id)) {
  throw new Error('Store withdraw accepted a story owned by someone else')
}
if (!(await listApprovedTestimonies()).some((item) => item.id === ownerSubmit.testimony.id)) {
  throw new Error('A story left public view after another member tried to withdraw it')
}
if ((await listTestimoniesForUser(stranger.id)).some((item) => item.id === ownerSubmit.testimony.id)) {
  throw new Error('Another member could list a story they do not own')
}
if (!(await listTestimoniesForUser(owner.id)).some((item) => item.id === ownerSubmit.testimony.id && item.status === 'approved')) {
  throw new Error('The owner list is missing their published story')
}

const ownerWithdraw = await withdrawMemberTestimony(owner.id, ownerDream.id, 'seeker')
if (!ownerWithdraw.ok) throw new Error(`Owner withdraw failed: ${ownerWithdraw.error}`)
if ((await listApprovedTestimonies()).some((item) => item.id === ownerSubmit.testimony.id)) {
  throw new Error('The owner withdraw left the story in public view')
}
if ((await listTestimoniesForUser(owner.id)).find((item) => item.id === ownerSubmit.testimony.id)?.status !== 'withdrawn') {
  throw new Error('The owner list did not mark the story withdrawn')
}

const submitForm = [
  readFileSync(new URL('../components/owner/SharedDreamsSubmit.tsx', import.meta.url), 'utf8'),
  readFileSync(new URL('../components/owner/MatchRatingPicker.tsx', import.meta.url), 'utf8'),
  readFileSync(new URL('../lib/testimonies.ts', import.meta.url), 'utf8'),
].join('\n')
for (const line of [
  'How closely did the Dream Mapping match what happened?',
  'This helps others see how the study tool compares with what unfolded.',
  'What happened',
  'I allow Dream Realm to show this dream and Dream Mapping publicly.',
  'Not at all',
  'Very closely',
]) {
  if (!submitForm.includes(line)) throw new Error(`Shared Dreams form is missing copy: ${line}`)
}
if (submitForm.includes('emails or newsletters')) {
  throw new Error('Shared Dreams form still mentions emails or newsletters')
}
if (submitForm.includes("whatHappened: ''")) {
  throw new Error('Shared Dreams form still sends an empty what happened value')
}

const shareBox = readFileSync(new URL('../components/owner/TestimonyShare.tsx', import.meta.url), 'utf8')
for (const line of [
  'SHARE THIS STORY',
  'Send it to someone privately, or share it publicly with others.',
  'PRIVATE',
  'Send a link to someone you choose.',
  'PUBLIC',
  'Others on Dream Realm will be able to see it.',
  'Share publicly',
  'Copy link',
]) {
  if (!shareBox.includes(line)) throw new Error(`Share box is missing copy: ${line}`)
}
if (shareBox.indexOf('>PRIVATE<') > shareBox.indexOf('>PUBLIC<')) {
  throw new Error('Share box should list private sending before public sharing')
}
for (const phrase of [
  'Share as a testimony',
  'Withdraw testimony',
  '>Share this story<',
  'The testimony could not',
  'Testimony published',
  'Testimony pending',
]) {
  if (shareBox.includes(phrase)) throw new Error(`Share box still uses old wording: ${phrase}`)
}

const sharedPage = [
  readFileSync(new URL('../app/shared-dreams/page.tsx', import.meta.url), 'utf8'),
  readFileSync(new URL('../components/owner/SharedDreamsLive.tsx', import.meta.url), 'utf8'),
  readFileSync(new URL('../components/owner/SharedDreamsBoard.tsx', import.meta.url), 'utf8'),
  readFileSync(new URL('../lib/testimonies.ts', import.meta.url), 'utf8'),
].join('\n')
for (const line of [
  'Your shared dreams',
  'You can remove a dream you shared at any time. It stays saved in your account.',
  'You haven&apos;t shared any dreams yet.',
  'Unpublish my dream',
  'Remove this dream from Shared Dreams? Your dream and its mapping stay saved in your account.',
  'Waiting for review',
  'Published',
  'Unpublished by owner',
  'Withdrawn',
  'Not approved',
  'signedIn={member.signedIn}',
]) {
  if (!sharedPage.includes(line)) throw new Error(`Shared Dreams page is missing copy: ${line}`)
}

const mappingList = readFileSync(new URL('../components/owner/ReadingsClient.tsx', import.meta.url), 'utf8')
const mappingPage = readFileSync(new URL('../app/dream-mapping/page.tsx', import.meta.url), 'utf8')
const mappingDetail = readFileSync(new URL('../app/dream-mapping/[id]/page.tsx', import.meta.url), 'utf8')
for (const source of [mappingList, mappingPage, mappingDetail, shareBox]) {
  if (source.includes('Shared publicly · Unpublish') || source.includes('/shared-dreams#your-shared-dreams')) {
    throw new Error('Dream Mapping pages must not include a Shared Dreams unpublish link')
  }
  if (source.includes('Unpublish my dream') || source.includes('>Withdraw<')) {
    throw new Error('Dream Mapping pages must not include a withdraw or unpublish control')
  }
}

const help = readFileSync(new URL('../app/help/page.tsx', import.meta.url), 'utf8')
const privacy = readFileSync(new URL('../app/privacy/page.tsx', import.meta.url), 'utf8')
if (help.includes('withdrawn from the mapping page') || privacy.includes('from the mapping page, which removes it from')) {
  throw new Error('Help or Privacy still says a shared dream is withdrawn from the mapping page')
}
if (!help.includes('withdrawn from the Shared Dreams page') || !privacy.includes('withdraw a shared dream from the Shared Dreams page')) {
  throw new Error('Help and Privacy must say a shared dream is withdrawn from the Shared Dreams page')
}

const about = readFileSync(new URL('../app/about/page.tsx', import.meta.url), 'utf8')
if (!about.includes('How it works')) throw new Error('About page is missing How it works')
if (!about.includes('What We Believe')) throw new Error('About page is missing What We Believe')
if (!about.includes('godly counsel')) throw new Error('What We Believe must keep godly lowercase')
const howStart = about.indexOf('How it works')
const howEnd = about.indexOf('What We Believe')
const howCopy = about.slice(howStart, howEnd).toLowerCase()
for (const phrase of [...BANNED_DIRECTIVE_PHRASES, ...BANNED_PHRASE_VARIANTS]) {
  if (howCopy.includes(phrase.toLowerCase())) {
    throw new Error(`How it works contains a blocked phrase: ${phrase}`)
  }
}
const believeStart = about.indexOf('What We Believe')
const believeEnd = about.indexOf('Frequently Asked Questions')
const believeCopy = about.slice(believeStart, believeEnd)
for (const line of [
  'The Bible is God&apos;s Word and the final authority.',
  'Jesus Christ is Lord. God has spoken most fully through His Son, and no dream or vision replaces Him.',
  'God can still speak through dreams. Scripture shows God speaking to people in the night, and He has promised to pour out His Spirit.',
  'Not every dream is a message. Some dreams simply come from the cares of the day.',
  'Dream Mapping belongs to God. A Dream Mapping is only a possibility for study. It never speaks for God, and it points back to prayer, Scripture and trusted biblical counsel.',
  'Everything should be tested.',
  'Wisdom comes through prayer and godly counsel.',
  'All scripture is given by inspiration of God, and is profitable for doctrine, for reproof, for correction, for instruction in righteousness.',
  'Do not interpretations belong to God?',
  'In the multitude of counsellors there is safety.',
]) {
  if (!believeCopy.includes(line)) throw new Error(`What We Believe is missing exact copy: ${line}`)
}

console.log('Testimony consent, withdraw, review, gating, and About wording passed')
process.exit(0)
