import type { FreeResult, FreeSymbol } from './types'

export const FREE_LOCKED_SYMBOL_PLACEHOLDER: FreeSymbol = {
  name: 'Lorem ipsum',
  meaning: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor.',
}

/** Keep the first free symbol card intact and replace every later card with placeholder text. */
export function redactFreeResultForClient(result: FreeResult): FreeResult {
  return {
    tier: 'free',
    title: result.title,
    symbols: result.symbols.map((symbol, index) =>
      index === 0
        ? { name: symbol.name, meaning: symbol.meaning }
        : {
            name: `${FREE_LOCKED_SYMBOL_PLACEHOLDER.name} ${index + 1}`,
            meaning: FREE_LOCKED_SYMBOL_PLACEHOLDER.meaning,
          },
    ),
  }
}

export function publicFreeInterpretPayload<T extends { result?: { tier?: string } }>(payload: T): T {
  const result = payload.result
  if (!result || result.tier !== 'free' || !('symbols' in result) || !Array.isArray(result.symbols)) {
    return payload
  }
  return {
    ...payload,
    result: redactFreeResultForClient(result as FreeResult),
  }
}
