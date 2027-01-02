export type Plan = 'none' | 'seeker' | 'disciple'

export type UserRecord = {
  id: string
  email: string
  name: string
  passwordHash: string
  plan: Plan
  billingInterval: 'month' | 'year' | null
  stripeCustomerId: string | null
  stripeSubscriptionId: string | null
  marketingOptIn: boolean
  marketingOptInAt: string | null
  unsubscribeToken: string
  passwordChangedAt: string | null
  createdAt: string
}

export type FreeSymbol = { name: string; meaning: string }

export type FreeResult = {
  tier: 'free'
  title: string
  symbols: FreeSymbol[]
}

export type SeekerSymbol = {
  name: string
  language: 'Hebrew' | 'Greek'
  originalWord: string
  transliteration: string
  strongs: string
  meaning: string
  possibilities: string
  sourceUrl?: string
}

/** English story word plus the verified Hebrew or Greek script shown beside it. */
export type StoryHighlight = {
  word: string
  originalWord: string
}

export type SeekerResult = {
  tier: 'seeker'
  title: string
  overview: string
  highlightWords: string[]
  symbols: SeekerSymbol[]
  similarDreams?: SimilarDream[] | null
  prayer?: string | null
  storyParagraphs?: string[]
  storyHighlights?: StoryHighlight[]
}

export type ScriptureRef = { reference: string; quote: string; sourceUrl?: string }

export type SimilarDream = {
  reference: string
  quote: string
  connection: string
  sourceUrl?: string
}

export type RelatedPassage = {
  reference: string
  quote: string
  sourceUrl?: string
}

export type DiscipleSymbol = {
  name: string
  language: 'Hebrew' | 'Greek'
  originalWord: string
  transliteration: string
  strongs: string
  meaning: string
  scriptures: ScriptureRef[]
  sourceUrl?: string
}

export type DiscipleResult = {
  tier: 'disciple' | 'one-time'
  title: string
  scriptureAnchor: string
  scriptureAnchorQuote?: string
  scriptureAnchorUrl?: string
  relatedPassages?: RelatedPassage[]
  interpretation: string
  highlightWords: string[]
  symbols: DiscipleSymbol[]
  similarDreams?: SimilarDream[] | null
  prayer?: string | null
  storyParagraphs?: string[]
  storyHighlights?: StoryHighlight[]
}

export type InterpretationResult = FreeResult | SeekerResult | DiscipleResult

export type DreamRecord = {
  id: string
  userId: string
  title: string
  dreamText: string
  tier: 'seeker' | 'disciple'
  result: SeekerResult | DiscipleResult
  dreamDate: string
  unfoldNote: string
  createdAt: string
}

export type JournalRecord = {
  id: string
  userId: string
  title: string
  body: string
  mood: string
  entryDate: string
  dreamId: string | null
  createdAt: string
  updatedAt: string
}

export type DreamImageRecord = {
  id: string
  userId: string
  dreamId: string
  imageDataUrl: string
  createdAt: string
}

export type OneTimePass = {
  id: string
  stripeSessionId: string
  used: boolean
  dreamImageCredits: number
  dreamImageDreamHash: string | null
  buyerEmail: string | null
  createdAt: string
}

export type DreamImagePurchase = {
  id: string
  stripeSessionId: string
  userId: string | null
  oneTimeSessionId: string | null
  packId: string
  credits: number
  amountCents: number
  creditsUsed: number
  createdAt: string
}

export type DreamImageSalesSummary = {
  packsSold: number
  creditsSold: number
  creditsUsed: number
  revenueCents: number
}
