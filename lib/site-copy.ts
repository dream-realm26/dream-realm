/**
 * Visible labels for a saved dream result.
 * Change these constants to swap the public label.
 * Do not use "reading" or "interpretation" here.
 */
export const RESULT_NOUN = 'Dream Mapping'
export const RESULT_NOUN_PLURAL = 'Dream Mappings'
export const RESULT_NOUN_TITLE = 'Dream Mapping'
export const RESULT_NOUN_TITLE_PLURAL = 'Dream Mappings'
export const DREAM_MAPPING_LIST_PATH = '/dream-mapping'

export function dreamMappingPath(id: string): string {
  return `/dream-mapping/${id}`
}
