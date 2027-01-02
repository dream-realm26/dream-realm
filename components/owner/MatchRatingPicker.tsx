'use client'

import { MATCH_RATING_OPTIONS, type MatchRating } from '@/lib/testimonies'

export function MatchRatingPicker({
  value,
  onChange,
  name,
}: {
  value: MatchRating | null
  onChange: (value: MatchRating) => void
  name: string
}) {
  return (
    <fieldset className="match-rating-picker">
      <legend>How closely did the Dream Mapping match what happened?</legend>
      <p className="match-rating-help">This helps others see how the study tool compares with what unfolded.</p>
      <div className="match-rating-pills" role="radiogroup" aria-required="true" aria-label="How closely did the Dream Mapping match what happened?">
        {MATCH_RATING_OPTIONS.map((option) => (
          <button
            key={option.value}
            type="button"
            role="radio"
            name={name}
            aria-checked={value === option.value}
            className={`match-rating-pill${value === option.value ? ' selected' : ''}`}
            onClick={() => onChange(option.value)}
          >
            {option.label}
          </button>
        ))}
      </div>
    </fieldset>
  )
}
