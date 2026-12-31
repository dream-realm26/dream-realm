import {
  BIBLE_GRAPHE_ENDPOINT,
  sanitizeBibleGrapheArgs,
  type BibleGrapheTool,
} from './bible-privacy'
import { KJV_TRANSLATION } from './bible-refs'

export const BIBLE_GRAPHE_TIMEOUT_MS = 8000

export class BibleGrapheNotFoundError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'BibleGrapheNotFoundError'
  }
}

export function isBibleGrapheNotFoundError(error: unknown): boolean {
  return error instanceof BibleGrapheNotFoundError ||
    (error instanceof Error && error.name === 'BibleGrapheNotFoundError')
}

export function isBibleGrapheNotFoundText(text: string): boolean {
  return /could not parse (?:verse )?reference|no hebrew or greek lexicon entry found|no (?:kjv )?verses? found|passage not found|reference not found/i.test(
    text.trim(),
  )
}

export type BibleGrapheCall = {
  tool: BibleGrapheTool
  args: Record<string, unknown>
}

export type BibleGrapheTransport = (call: BibleGrapheCall) => Promise<string>

let transportOverride: BibleGrapheTransport | null = null
const recordedCalls: BibleGrapheCall[] = []

export function setBibleGrapheTransportForTests(transport: BibleGrapheTransport | null): void {
  transportOverride = transport
}

export function recordedBibleGrapheCalls(): BibleGrapheCall[] {
  return recordedCalls
}

export function resetRecordedBibleGrapheCalls(): void {
  recordedCalls.length = 0
}

export function cacheKeyForLookup(tool: BibleGrapheTool, args: Record<string, string | number>): string {
  return JSON.stringify({ tool, translation: KJV_TRANSLATION, args })
}

async function postMcp(body: unknown, timeoutMs: number): Promise<unknown> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const response = await fetch(BIBLE_GRAPHE_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json, text/event-stream',
        'MCP-Protocol-Version': '2025-03-26',
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    })
    if (!response.ok) {
      throw new Error(`Bible Graphe returned HTTP ${response.status}`)
    }
    const contentType = response.headers.get('content-type') || ''
    const text = await response.text()
    if (contentType.includes('text/event-stream')) {
      const dataLines = text
        .split('\n')
        .filter((line) => line.startsWith('data:'))
        .map((line) => line.slice(5).trim())
        .filter(Boolean)
      const last = dataLines[dataLines.length - 1]
      if (!last) throw new Error('Bible Graphe returned an empty event stream')
      return JSON.parse(last)
    }
    return JSON.parse(text)
  } finally {
    clearTimeout(timer)
  }
}

function resultText(payload: unknown): string {
  if (!payload || typeof payload !== 'object') throw new Error('Bible Graphe returned an empty response')
  const record = payload as {
    error?: { message?: string }
    result?: { isError?: boolean; content?: Array<{ type?: string; text?: string }> }
  }
  if (record.error?.message) {
    if (isBibleGrapheNotFoundText(record.error.message)) {
      throw new BibleGrapheNotFoundError(record.error.message)
    }
    throw new Error(record.error.message)
  }
  const text = record.result?.content?.find((item) => item.type === 'text' || item.text)?.text
  if (!text) throw new Error('Bible Graphe returned no text')
  if (record.result?.isError || isBibleGrapheNotFoundText(text)) {
    if (isBibleGrapheNotFoundText(text)) throw new BibleGrapheNotFoundError(text)
    throw new Error(text)
  }
  return text
}

async function callOnce(tool: BibleGrapheTool, args: Record<string, string | number>): Promise<string> {
  const payload = await postMcp(
    {
      jsonrpc: '2.0',
      id: Date.now(),
      method: 'tools/call',
      params: { name: tool, arguments: args },
    },
    BIBLE_GRAPHE_TIMEOUT_MS,
  )
  return resultText(payload)
}

export async function callBibleGraphe(tool: BibleGrapheTool, args: Record<string, unknown>): Promise<string> {
  const clean = sanitizeBibleGrapheArgs(tool, args)
  recordedCalls.push({ tool, args: clean })

  if (transportOverride) {
    return transportOverride({ tool, args: clean })
  }

  let lastError: unknown
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      return await callOnce(tool, clean)
    } catch (error) {
      lastError = error
    }
  }
  throw lastError instanceof Error ? lastError : new Error('Bible Graphe lookup failed')
}

export async function grapheLookupPassage(reference: string): Promise<string> {
  return callBibleGraphe('lookup_passage', { reference, translation: KJV_TRANSLATION })
}

export async function grapheCrossReferences(
  reference: string,
  kind: 'all' | 'quote' | 'parallel' | 'related' = 'all',
  limit = 8,
): Promise<string> {
  return callBibleGraphe('get_cross_references', {
    reference,
    kind,
    translation: KJV_TRANSLATION,
    limit,
  })
}

export async function grapheLookupWord(query: string, lang?: 'he' | 'gr'): Promise<string> {
  return callBibleGraphe('lookup_word', lang ? { query, lang } : { query })
}

export async function grapheSearchScripture(
  query: string,
  lang: 'en' | 'he' | 'gr' = 'en',
  tier: 'all' | 'exact' | 'similar' | 'related' = 'all',
  limit = 8,
): Promise<string> {
  return callBibleGraphe('search_scripture', {
    query,
    lang,
    translation: KJV_TRANSLATION,
    tier,
    limit,
  })
}
