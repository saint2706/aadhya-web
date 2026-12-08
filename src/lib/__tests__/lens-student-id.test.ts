import { describe, it, expect } from 'vitest'
import {
  checkDigit,
  mapUiLocaleToLensLanguage,
  parseStudentId,
  validateStudentId,
} from '../lens-student-id'

describe('lens-student-id', () => {
  it('validates Project O Student IDs with base-36 Luhn and trim/uppercase', () => {
    expect(checkDigit('GA-05-DEM-00107')).toBe('1')
    expect(validateStudentId('  ga-05-dem-00107-1  ').ok).toBe(true)
    expect(parseStudentId('GA-05-DEM-00107-1')).toEqual({
      state: 'GA',
      rto: 'GA-05',
      school: 'DEM',
      serial: 107,
      check: '1',
    })
  })

  it('rejects serial 00000 even when check digit is valid', () => {
    const body = 'GA-05-DEM-00000'
    const idWithValidLuhn = `${body}-${checkDigit(body)}`
    const result = validateStudentId(idWithValidLuhn)
    expect(result.ok).toBe(false)
    expect(result.errors).toContain('Serial 00000 is never issued')
  })

  it('rejects mistyped check digits and malformed strings', () => {
    expect(validateStudentId('GA-05-DEM-00107-9').ok).toBe(false)
    expect(validateStudentId('BAD-ID').ok).toBe(false)
  })

  it('maps UI locales to instrument languages with en fallback', () => {
    expect(mapUiLocaleToLensLanguage('en')).toBe('en')
    expect(mapUiLocaleToLensLanguage('es')).toBe('en')
    expect(mapUiLocaleToLensLanguage('fr')).toBe('en')
    expect(mapUiLocaleToLensLanguage('hi')).toBe('en')
    expect(mapUiLocaleToLensLanguage('mr')).toBe('mr')
    expect(mapUiLocaleToLensLanguage('mr-IN')).toBe('mr')
    expect(mapUiLocaleToLensLanguage('kok')).toBe('kok')
    expect(mapUiLocaleToLensLanguage(undefined)).toBe('en')
  })
})
