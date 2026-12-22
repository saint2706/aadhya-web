import { describe, it, expect } from 'vitest'
import {
  completeLensAssessmentSchema,
  startLensAssessmentSchema,
  studentIdSchema,
  submitLensAnswerSchema,
} from '../lens-assessment'
import { checkDigit } from '@/lib/lens-student-id'

describe('lens-assessment Zod schemas', () => {
  const validPersonUuid = '550e8400-e29b-41d4-a716-446655440000'
  const validAssessmentUuid = '660e8400-e29b-41d4-a716-446655440001'

  it('validates studentIdSchema and rejects serial 00000 and bad Luhn digits', () => {
    expect(studentIdSchema.parse('  ga-05-dem-00107-1  ')).toBe(
      'GA-05-DEM-00107-1'
    )

    const zeroSerial = `GA-05-DEM-00000-${checkDigit('GA-05-DEM-00000')}`
    expect(studentIdSchema.safeParse(zeroSerial).success).toBe(false)
    expect(studentIdSchema.safeParse('GA-05-DEM-00107-9').success).toBe(false)
  })

  it('validates startLensAssessmentSchema strictly', () => {
    const valid = startLensAssessmentSchema.safeParse({
      instrumentCode: ' EBA_OBS ',
      subjectPersonId: validPersonUuid,
      subjectStudentId: 'ga-05-dem-00107-1',
      respondentRole: 'TEACHER',
      observerCode: ' T-A ',
      language: 'en',
      schoolName: ' Demo School ',
      nepStage: 'Secondary',
    })
    expect(valid.success).toBe(true)

    expect(
      startLensAssessmentSchema.safeParse({
        instrumentCode: 'EBA_OBS',
        subjectPersonId: 'not-a-uuid',
        respondentRole: 'TEACHER',
        observerCode: 'T-A',
      }).success
    ).toBe(false)

    expect(
      startLensAssessmentSchema.safeParse({
        instrumentCode: 'EBA_OBS',
        subjectPersonId: validPersonUuid,
        respondentRole: 'TEACHER',
        observerCode: '   ',
      }).success
    ).toBe(false)

    expect(
      startLensAssessmentSchema.safeParse({
        instrumentCode: 'EBA_OBS',
        subjectPersonId: validPersonUuid,
        respondentRole: 'TEACHER',
        observerCode: 'T-A',
        language: 'es',
      }).success
    ).toBe(false)
  })

  it('validates submitLensAnswerSchema and completeLensAssessmentSchema', () => {
    expect(
      submitLensAnswerSchema.safeParse({
        assessmentId: validAssessmentUuid,
        itemKey: 'EBA_L_1',
        responseCode: 5,
      }).success
    ).toBe(true)

    expect(
      submitLensAnswerSchema.safeParse({
        assessmentId: validAssessmentUuid,
        itemKey: 'EBA_L_1',
        responseCode: 6,
      }).success
    ).toBe(false)

    expect(
      completeLensAssessmentSchema.safeParse({
        assessmentId: validAssessmentUuid,
      }).success
    ).toBe(true)
  })
})
