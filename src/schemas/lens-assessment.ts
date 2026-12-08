import { z } from 'zod'
import {
  LENS_INSTRUMENT_LANGUAGES,
  STUDENT_ID_REGEX,
  parseStudentId,
  validateStudentId,
} from '@/lib/lens-student-id'

/**
 * Zod request schemas matching aadhya-server Lens DTO contracts.
 */

export const respondentRoleSchema = z.enum([
  'SELF',
  'TEACHER',
  'PARENT',
  'FACILITATOR',
])
export const languageCodeSchema = z.enum(LENS_INSTRUMENT_LANGUAGES)
export const nepStageSchema = z.enum([
  'Foundational',
  'Preparatory',
  'Middle',
  'Secondary',
  'Post-Secondary',
])

export const responseCodeSchema = z.number().int().min(1).max(5)

export const studentIdSchema = z
  .string()
  .trim()
  .toUpperCase()
  .regex(
    STUDENT_ID_REGEX,
    'Student ID must match STATE-RTO-SCHOOL-SERIAL-CHECK'
  )
  .refine(id => {
    const parts = parseStudentId(id)
    return parts !== null && parts.serial !== 0
  }, 'Student ID serial 00000 is never issued')
  .refine(
    id => validateStudentId(id).ok,
    'Student ID Luhn check digit is invalid'
  )

export const startLensAssessmentSchema = z
  .object({
    instrumentCode: z.string().trim().min(1).max(32),
    subjectPersonId: z.string().uuid('subjectPersonId must be a valid UUID'),
    subjectStudentId: studentIdSchema.optional(),
    respondentRole: respondentRoleSchema,
    observerCode: z.string().trim().min(1).max(16),
    language: languageCodeSchema.default('en'),
    schoolName: z.string().trim().min(1).max(120).optional(),
    nepStage: nepStageSchema.optional(),
  })
  .strict()

export const submitLensAnswerSchema = z
  .object({
    assessmentId: z.string().uuid('assessmentId must be a valid UUID'),
    itemKey: z.string().trim().min(1).max(64),
    activityId: z.string().uuid().optional(),
    responseCode: responseCodeSchema,
  })
  .strict()

export const completeLensAssessmentSchema = z
  .object({
    assessmentId: z.string().uuid('assessmentId must be a valid UUID'),
  })
  .strict()
