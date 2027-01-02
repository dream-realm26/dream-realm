import { canonicalSymbolName } from './patterns'
import { currentSynonymGroups } from './patterns'
import { kjvVerseByReference, kjvVerses, type KjvVerse } from './kjv-corpus'

export type BiblicalLink = {
  reference: string
  quote: string
}

/**
 * Preferred King James verses for known symbols.
 * Each reference is checked against the bundled KJV text before it is shown.
 * A verse is used only when the symbol word or image actually appears in it.
 */
const PREFERRED_REFERENCES: Record<string, string> = {
  basket: 'Genesis 40:17',
  color: 'Genesis 37:3',
  costly: '1 Kings 5:17',
  'fine linen': 'Revelation 19:8',
  linen: 'Revelation 19:8',
  house: 'Genesis 7:1',
  merchant: 'Matthew 13:45',
  path: 'Psalm 16:11',
  pull: 'Ezekiel 17:9',
  reap: 'Galatians 6:7',
  root: 'Isaiah 11:10',
  uproot: 'Matthew 15:13',
  royal: 'Esther 8:15',
  'royal blue': 'Esther 8:15',
  seat: 'Psalm 1:1',
  serve: 'Joshua 24:15',
  stolen: 'Genesis 30:33',
  walk: 'Genesis 5:24',
  'cart/wagon': 'Genesis 45:19',
  chariot: 'Genesis 41:43',
  garment: 'Genesis 39:12',
  robe: 'Exodus 28:4',
  silence: 'Psalm 39:2',
  door: 'Genesis 4:7',
  gate: 'Genesis 22:17',
  water: 'Genesis 1:2',
  wheat: 'Genesis 30:14',
  wisdom: 'Proverbs 4:7',
  silk: 'Ezekiel 16:10',
  serpent: 'Genesis 3:1',
  infant: 'Luke 18:15',
  child: 'Isaiah 9:6',
  light: 'Genesis 1:3',
  lamp: 'Genesis 15:17',
  sword: 'Genesis 3:24',
  mountain: 'Genesis 8:4',
  hill: 'Genesis 7:19',
  sea: 'Genesis 1:10',
  river: 'Genesis 2:10',
  fire: 'Genesis 19:24',
  crown: '2 Samuel 1:10',
  diadem: 'Isaiah 62:3',
  key: 'Isaiah 22:22',
  book: 'Exodus 17:14',
  horse: 'Genesis 47:17',
  bird: 'Genesis 7:14',
  dove: 'Genesis 8:8',
  tree: 'Genesis 1:11',
  stone: 'Genesis 28:18',
  rock: 'Exodus 17:6',
  bread: 'Genesis 3:19',
  wine: 'Genesis 9:21',
  cup: 'Genesis 40:11',
  bride: 'Isaiah 62:5',
  wife: 'Genesis 2:24',
  bridegroom: 'Psalm 19:5',
  husband: 'Genesis 3:6',
  angel: 'Genesis 16:7',
  answer: 'Genesis 41:16',
}

function variantsByCanonical(): Map<string, string[]> {
  return new Map(
    currentSynonymGroups().map((group) => [group.canonical.toLowerCase(), group.variants.map((item) => item.toLowerCase())]),
  )
}

export function clearBiblicalCaches() {
  linkCache.clear()
  versesCache.clear()
}

const linkCache = new Map<string, BiblicalLink | null>()
const versesCache = new Map<string, BiblicalVerseList>()

export type VerseMatch = {
  start: number
  end: number
}

export type BiblicalVerseHit = {
  reference: string
  text: string
  matches: VerseMatch[]
}

export type BiblicalVerseList = {
  symbol: string
  verses: BiblicalVerseHit[]
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function britishForms(word: string): string[] {
  const forms = [word]
  if (word.includes('color')) forms.push(word.replace(/color/g, 'colour'))
  if (word.includes('colour')) forms.push(word.replace(/colour/g, 'color'))
  return forms
}

function inflections(word: string): string[] {
  const forms = new Set<string>()
  for (const base of britishForms(word)) {
    forms.add(base)
    if (base.includes(' ')) continue
    forms.add(`${base}s`)
    forms.add(`${base}es`)
    forms.add(`${base}ed`)
    forms.add(`${base}ing`)
    forms.add(`${base}eth`)
    forms.add(`${base}est`)
    if (base.endsWith('y') && base.length > 2) forms.add(`${base.slice(0, -1)}ies`)
    if (base.endsWith('e')) {
      forms.add(`${base}d`)
      forms.add(`${base.slice(0, -1)}ing`)
    }
  }
  return Array.from(forms)
}

/** Dream-label synonyms that must not pull unrelated King James verses. */
const KJV_EXCLUDED_VARIANTS: Record<string, string[]> = {
  child: ['kid', 'kids'],
}

function searchTerms(canonical: string): string[] {
  const key = canonical.toLowerCase()
  const terms = new Set<string>()
  const excluded = new Set(KJV_EXCLUDED_VARIANTS[key] ?? [])
  const add = (value: string) => {
    const trimmed = value.trim().toLowerCase()
    if (!trimmed || excluded.has(trimmed)) return
    for (const form of inflections(trimmed)) {
      if (!excluded.has(form)) terms.add(form)
    }
  }
  add(key)
  for (const variant of variantsByCanonical().get(key) ?? []) add(variant)
  return Array.from(terms).sort((a, b) => b.length - a.length || a.localeCompare(b))
}

function termPattern(term: string): RegExp {
  const parts = term.split(/\s+/).map(escapeRegExp)
  return new RegExp(`\\b${parts.join('\\s+')}\\b`, 'i')
}

function verseHasTerm(text: string, terms: string[]): boolean {
  return terms.some((term) => termPattern(term).test(text))
}

function verseHasAllWords(text: string, canonical: string): boolean {
  const words = canonical
    .toLowerCase()
    .split(/\s+/)
    .filter((word) => word.length > 2)
  if (words.length < 2) return false
  return words.every((word) => inflections(word).some((form) => termPattern(form).test(text)))
}

function verseMatches(verse: KjvVerse, canonical: string, terms: string[]): boolean {
  if (verseHasTerm(verse.text, terms)) return true
  return verseHasAllWords(verse.text, canonical)
}

function highlightTerms(canonical: string, terms: string[]): string[] {
  const extra = new Set(terms)
  for (const word of canonical.toLowerCase().split(/\s+/).filter((item) => item.length > 2)) {
    for (const form of inflections(word)) extra.add(form)
  }
  return Array.from(extra).sort((a, b) => b.length - a.length || a.localeCompare(b))
}

function findMatches(text: string, terms: string[]): VerseMatch[] {
  const taken = new Array<boolean>(text.length).fill(false)
  const matches: VerseMatch[] = []
  for (const term of terms) {
    const pattern = new RegExp(termPattern(term).source, 'gi')
    let found = pattern.exec(text)
    while (found) {
      const start = found.index
      const end = start + found[0].length
      let overlaps = false
      for (let index = start; index < end; index += 1) {
        if (taken[index]) {
          overlaps = true
          break
        }
      }
      if (!overlaps && end > start) {
        for (let index = start; index < end; index += 1) taken[index] = true
        matches.push({ start, end })
      }
      found = pattern.exec(text)
    }
  }
  return matches.sort((a, b) => a.start - b.start)
}

function toLink(verse: KjvVerse): BiblicalLink {
  return { reference: verse.reference, quote: verse.text }
}

export function biblicalLinkForSymbol(name: string): BiblicalLink | null {
  const canonical = canonicalSymbolName(name)
  const key = canonical.toLowerCase()
  if (linkCache.has(key)) return linkCache.get(key) ?? null

  const terms = searchTerms(canonical)
  const preferred = PREFERRED_REFERENCES[key]
  if (preferred) {
    const verse = kjvVerseByReference(preferred)
    if (verse && verseMatches(verse, canonical, terms)) {
      const link = toLink(verse)
      linkCache.set(key, link)
      return link
    }
  }

  for (const verse of kjvVerses()) {
    if (!verseMatches(verse, canonical, terms)) continue
    const link = toLink(verse)
    linkCache.set(key, link)
    return link
  }

  linkCache.set(key, null)
  return null
}

export function biblicalVersesForSymbol(name: string): BiblicalVerseList | null {
  const canonical = canonicalSymbolName(name)
  const key = canonical.toLowerCase()
  if (!key) return null
  const cached = versesCache.get(key)
  if (cached) return cached

  const terms = searchTerms(canonical)
  const marks = highlightTerms(canonical, terms)
  const verses: BiblicalVerseHit[] = []
  for (const verse of kjvVerses()) {
    if (!verseMatches(verse, canonical, terms)) continue
    verses.push({
      reference: verse.reference,
      text: verse.text,
      matches: findMatches(verse.text, marks),
    })
  }
  if (!verses.length) return null
  const list = { symbol: canonical, verses }
  versesCache.set(key, list)
  return list
}

export function biblicalLinksForNames(names: string[]): Record<string, BiblicalLink> {
  const links: Record<string, BiblicalLink> = {}
  for (const name of names) {
    const key = canonicalSymbolName(name).toLowerCase()
    if (!key || links[key]) continue
    const link = biblicalLinkForSymbol(name)
    if (link) links[key] = link
  }
  return links
}
