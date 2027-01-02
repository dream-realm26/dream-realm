import { matchRatingLabel, type MatchRating } from '@/lib/testimonies'

export function MatchRatingLine({ rating }: { rating: MatchRating | null | undefined }) {
  if (!rating) return null
  return (
    <p className="match-rating-line">
      <span className="match-rating-dots" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((value) => (
          <span key={value} className={`match-rating-dot${value <= rating ? ' filled' : ''}`} />
        ))}
      </span>
      <span>Mapping matched: {matchRatingLabel(rating)}</span>
    </p>
  )
}
