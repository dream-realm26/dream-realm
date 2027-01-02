export const linkCache = new Map<string, { reference: string; quote: string } | null>()
export const versesCache = new Map<
  string,
  {
    symbol: string
    verses: Array<{
      reference: string
      text: string
      matches: Array<{ start: number; end: number }>
    }>
  }
>()

export function clearBiblicalCaches() {
  linkCache.clear()
  versesCache.clear()
}
