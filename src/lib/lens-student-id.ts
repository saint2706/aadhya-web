/**
 * Thin client-side Project O Student ID format/Luhn validation and UI-to-instrument locale mapping.
 * Server aadhya-server holds authoritative consent gating and ZERO_FLOOR_V1 scoring.
 */

export const STUDENT_ID_REGEX = /^([A-Z]{2})-(\d{2})-([A-Z]{3})-(\d{5})-(\d)$/

export const LENS_INSTRUMENT_LANGUAGES = ['en', 'mr', 'kok'] as const
export type LensInstrumentLanguage = (typeof LENS_INSTRUMENT_LANGUAGES)[number]

export interface ParsedStudentId {
  state: string
  rto: string
  school: string
  serial: number
  check: string
}

export function checkDigit(body: string): string {
  const digits = body
    .replace(/[^0-9A-Z]/gi, '')
    .toUpperCase()
    .split('')
    .map(c => parseInt(c, 36).toString())
    .join('')

  let total = 0
  digits
    .split('')
    .reverse()
    .forEach((ch, i) => {
      let n = Number(ch)
      if (i % 2 === 0) {
        n *= 2
        if (n > 9) {
          n -= 9
        }
      }
      total += n
    })

  return String((10 - (total % 10)) % 10)
}

export function parseStudentId(id: string): ParsedStudentId | null {
  const match = STUDENT_ID_REGEX.exec(String(id).trim().toUpperCase())
  if (!match) {
    return null
  }
  return {
    state: match[1],
    rto: `${match[1]}-${match[2]}`,
    school: match[3],
    serial: Number(match[4]),
    check: match[5],
  }
}

export function validateStudentId(rawId: string): {
  ok: boolean
  errors: string[]
  parts: ParsedStudentId | null
} {
  const id = String(rawId).trim().toUpperCase()
  const parts = parseStudentId(id)
  if (!parts) {
    return {
      ok: false,
      errors: [
        'Not in the format STATE-RTO-SCHOOL-SERIAL-CHECK, e.g. GA-05-DEM-00107-1',
      ],
      parts: null,
    }
  }

  const errors: string[] = []
  const body = id.slice(0, id.lastIndexOf('-'))
  const expected = checkDigit(body)
  if (expected !== parts.check) {
    errors.push(`Check digit should be ${expected}: a character is mistyped`)
  }
  if (parts.serial === 0) {
    errors.push('Serial 00000 is never issued')
  }

  return { ok: errors.length === 0, errors, parts }
}

/**
 * Maps aadhya-web UI locales (en, es, fr, hi) to supported Lens instrument languages (en, mr, kok)
 * with explicit fallback to 'en' when an instrument translation is unavailable.
 */
export function mapUiLocaleToLensLanguage(
  uiLocale?: string
): LensInstrumentLanguage {
  if (!uiLocale || typeof uiLocale !== 'string') {
    return 'en'
  }
  const normalized = uiLocale.trim().toLowerCase().split(/[-_]/)[0]
  if (normalized === 'mr') {
    return 'mr'
  }
  if (normalized === 'kok') {
    return 'kok'
  }
  return 'en'
}
