import { isValidDay, utcToday } from '@/lib/dates'
import { verseOfTheDayForDate } from '@/lib/verse-of-the-day'

export const dynamic = 'force-dynamic'

export async function GET(req: Request) {
  const requested = new URL(req.url).searchParams.get('date')?.trim() ?? ''
  const day = isValidDay(requested) ? requested : utcToday()
  const verse = await verseOfTheDayForDate(day)
  return Response.json(verse)
}
