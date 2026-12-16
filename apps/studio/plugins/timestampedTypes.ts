/** Document types that carry publishedAt / updatedAt. One list, read by the Studio publish action
 *  (autoTimestamps.ts) and by the stamp-updated-at Function filter (sanity.blueprint.ts, #345). */
export const TIMESTAMPED_TYPES = ['node', 'article', 'caseStudy', 'page'] as const
