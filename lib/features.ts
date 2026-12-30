export type FeatureId =
  | 'scriptureComparison'
  | 'prayer'
  | 'unfoldNote'
  | 'sharePrivately'
  | 'publicTestimony'
  | 'downloadPdf'
  | 'patterns'

export type FeatureAudience = 'free' | 'seeker' | 'disciple' | 'one-time'

/** Single map of reading and journal features to the plans that may use them. */
export const FEATURE_PLANS: Record<FeatureId, readonly FeatureAudience[]> = {
  scriptureComparison: ['seeker', 'disciple', 'one-time'],
  prayer: ['seeker', 'disciple', 'one-time'],
  unfoldNote: ['seeker', 'disciple'],
  sharePrivately: ['disciple'],
  publicTestimony: ['seeker', 'disciple'],
  downloadPdf: ['disciple', 'one-time'],
  patterns: ['disciple'],
}

export function audienceFromPlan(plan: string | null | undefined, tier?: string): FeatureAudience {
  if (tier === 'one-time') return 'one-time'
  if (plan === 'disciple') return 'disciple'
  if (plan === 'seeker') return 'seeker'
  return 'free'
}

export function canUseFeature(audience: FeatureAudience, feature: FeatureId): boolean {
  return FEATURE_PLANS[feature].includes(audience)
}

export function featureUpsell(feature: FeatureId): string {
  const plans = FEATURE_PLANS[feature]
  if (plans.includes('disciple') && !plans.includes('seeker')) return 'Available on Disciple'
  if (plans.includes('seeker')) return 'Available on Seeker'
  return 'Available on a paid plan'
}
