import { useQuery } from '@tanstack/react-query'
import { useChosenStudent } from '@/contexts/StudentContext'
import { ApiError } from '@/lib/axios'
import { activitiesApi } from '@/services/activitiesApi'
import { authService } from '@/services/authService'
import { educatorApi, type LensBand } from '@/services/educatorApi'

export interface IntelligenceProfileData {
  /** Scores to draw; null when the server gives bands instead. */
  intelligences: Record<string, number> | null
  bands?: LensBand[]
  /** For picking strengths, never for display: only clear strengths when there are bands. */
  ranking: Record<string, number>
}

export const PHYSICAL_HIDDEN =
  'Physical scores are not shown to you. They have no bands yet, and only a URF administrator can see the numbers.'

const BAND_ORDER = ['GREEN', 'AMBER', 'RED', 'UNDER_RESEARCH']

/** The server's top 3 can hold a weak area while few areas have a band. */
export const clearStrengths = (bands: LensBand[]) =>
  bands.filter(b => b.top3 && b.band !== 'RED')

const isForbidden = (err: unknown) =>
  err instanceof ApiError && err.status === 403

async function fetchFromLens(
  personId: string
): Promise<IntelligenceProfileData> {
  const { scoringModel, results } = await educatorApi.fetchLensResults(personId)
  const ranked = (list: LensBand[]) =>
    Object.fromEntries(list.map(b => [b.legacyKey, b.score ?? 0]))

  // The old scoring has no real bands: show its numbers, or nothing
  if (scoringModel === 'LEGACY_SUM') {
    if (results.some(b => typeof b.score !== 'number')) {
      throw new Error('Scores are not shown to parents with the old scoring.')
    }
    return { intelligences: ranked(results), ranking: ranked(results) }
  }
  return {
    intelligences: null,
    bands: [...results].sort(
      (a, b) =>
        BAND_ORDER.indexOf(a.band) - BAND_ORDER.indexOf(b.band) ||
        (b.score ?? 0) - (a.score ?? 0)
    ),
    ranking: ranked(clearStrengths(results)),
  }
}

/**
 * Maps all known API key variants to display names.
 * Backend may return UPPER_SNAKE (from JSON base scores) or
 * lowercase/kebab-case (from stored response records).
 */
const INTELLIGENCE_DISPLAY: Record<string, string> = {
  // UPPER_SNAKE (JSON metadata)
  LINGUISTIC: 'Linguistic',
  LOGICAL_MATHEMATICAL: 'Logical',
  MUSICAL: 'Musical',
  SPATIAL: 'Spatial',
  BODILY_KINESTHETIC: 'Bodily-Kinesthetic',
  INTERPERSONAL: 'Interpersonal',
  INTRAPERSONAL: 'Intrapersonal',
  NATURALISTIC: 'Naturalistic',
  // lowercase kebab-case (stored records)
  'linguistic': 'Linguistic',
  'logical-mathematical': 'Logical',
  'musical': 'Musical',
  'spatial': 'Spatial',
  'bodily-kinesthetic': 'Bodily-Kinesthetic',
  'interpersonal': 'Interpersonal',
  'intrapersonal': 'Intrapersonal',
  'naturalistic': 'Naturalistic',
}

const PHYSICAL_DISPLAY: Record<string, string> = {
  vision: 'Vision',
  hearing: 'Hearing',
  speech: 'Speech',
  intellectual: 'Intellectual',
  locomotor: 'Locomotor',
  smell: 'Smell',
  touch: 'Touch',
  movement: 'Movement',
}

/** Convert an API domain key to a short display name */
export function displayName(
  key: string,
  domain: 'intelligence' | 'physical'
): string {
  const map = domain === 'intelligence' ? INTELLIGENCE_DISPLAY : PHYSICAL_DISPLAY
  if (map[key]) return map[key]
  // Fallback: title-case the key
  return key
    .replace(/[-_]/g, ' ')
    .replace(/\b\w/g, c => c.toUpperCase())
}

/** Convert a raw { apiKey: score } map to { DisplayName: score } */
export function toDisplayScores(
  raw: Record<string, number>,
  domain: 'intelligence' | 'physical'
): Record<string, number> {
  const result: Record<string, number> = {}
  for (const [key, score] of Object.entries(raw)) {
    result[displayName(key, domain)] = Math.round(score)
  }
  return result
}

/** Return top N names from a { name: score } map */
export function topN(scores: Record<string, number>, n: number): string[] {
  return Object.entries(scores)
    .sort(([, a], [, b]) => b - a)
    .slice(0, n)
    .map(([name]) => name)
}

/** Opening text for pages that show bands. */
export function bandSummary(bands: LensBand[]): string[] {
  const top = clearStrengths(bands).map(b =>
    displayName(b.legacyKey, 'intelligence')
  )
  return [
    top.length > 0
      ? `Your clearest strengths so far: ${top.join(', ')}.`
      : 'No clear strengths yet. More answers are needed first.',
    'Each area has a band and a note about what it means.',
  ]
}

export function useIntelligenceScores() {
  const student = useChosenStudent()
  const userId = authService.getUser()?.id
  return useQuery<IntelligenceProfileData, Error>({
    queryKey: ['profile', 'intelligence', userId, student?.id],
    queryFn: async () => {
      if (student) return fetchFromLens(student.id)
      try {
        const { intelligences } = await activitiesApi.fetchIntelligences()
        return { intelligences, ranking: intelligences }
      } catch (err) {
        // The new scoring keeps raw scores from everyone but URF admins
        if (isForbidden(err) && userId) return fetchFromLens(userId)
        throw err
      }
    },
  })
}

/** `physical` is null when the server does not show these scores to the user. */
export function usePhysicalScores() {
  const student = useChosenStudent()
  return useQuery<{ physical: Record<string, number> | null }, Error>({
    queryKey: ['profile', 'physical', authService.getUser()?.id, student?.id],
    queryFn: async () => {
      if (student) return { physical: null }
      try {
        return await activitiesApi.fetchPhysical()
      } catch (err) {
        if (isForbidden(err)) return { physical: null }
        throw err
      }
    },
  })
}
