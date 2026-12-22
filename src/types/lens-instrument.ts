/**
 * Thin API contract types for Project A (Lens) client integration with aadhya-server.
 */

export type DomainCode = 'L' | 'LM' | 'S' | 'BK' | 'M' | 'IP' | 'IA' | 'N'

export const DOMAIN_ORDER: readonly DomainCode[] = [
  'L',
  'LM',
  'S',
  'BK',
  'M',
  'IP',
  'IA',
  'N',
] as const

export type EbaAnchor = 'ENVIRONMENT' | 'BIODIVERSITY' | 'AGRICULTURE'

export type NepStage =
  | 'Foundational'
  | 'Preparatory'
  | 'Middle'
  | 'Secondary'
  | 'Post-Secondary'

export type InstrumentFormat = 'TEXT' | 'PICTORIAL' | 'AUDIO' | 'OBSERVATION'

export type RespondentRole = 'SELF' | 'TEACHER' | 'PARENT' | 'FACILITATOR'

export type BandCode = 'GREEN' | 'YELLOW' | 'LIGHT_RED' | 'RED'

export type ResponseCode = 1 | 2 | 3 | 4 | 5

export type LensInstrumentLanguage = 'en' | 'mr' | 'kok'

export interface LocalizedText {
  en: string
  mr?: string
  kok?: string
}

export interface InstrumentDefinition {
  code: string
  version: string
  respondentType: 'SELF' | 'OBSERVER'
  name: LocalizedText
  languages: LensInstrumentLanguage[]
  itemsPerScreen: number
  format: InstrumentFormat
  respondents?: RespondentRole[]
  stages: NepStage[]
  maxPointsPerDomain: number
  scoringRule?: string
}

export interface DomainDefinition {
  code: DomainCode
  name: string
}

export interface ResponseScaleEntry {
  code: ResponseCode
  points: number
  label: string
}

export interface BandDefinition {
  code: BandCode
  minAvgCode: number
  maxAvgCode: number
  inclusiveMax: boolean
  label: string
  guidance: string
}

export interface InstrumentItem {
  itemKey: string
  domainCode: DomainCode
  ebaAnchor: EbaAnchor | null
  displayOrder: number
  text: string
}

export interface LensInstrumentPayload {
  instrument: InstrumentDefinition
  language: LensInstrumentLanguage
  requestedLocale: string
  domains: DomainDefinition[]
  responseScale: ResponseScaleEntry[]
  bands: BandDefinition[]
  items: InstrumentItem[]
}

/** Parents and students get only code and band. */
export interface DomainScoreResult {
  code: DomainCode
  points?: number
  maxPoints?: number
  pct?: number
  avgCode?: number | null
  band: BandCode | null
  rank?: number
  inTop3?: boolean
  answeredCount?: number
  totalItems?: number
}

export interface LensScoringResult {
  instrument: string
  scoringRuleVersion?: string
  maxPointsPerDomain?: number
  domains: DomainScoreResult[]
  top3?: DomainCode[]
  top3Tie?: boolean
  skippedCount?: number
  missingDisplayOrders?: number[]
}

export interface LensAssessmentRecord {
  id: string
  instrumentCode: string
  instrumentVersion: string
  subjectPersonId: string
  subjectStudentId?: string | null
  respondentRole: RespondentRole
  observerCode: string
  language: LensInstrumentLanguage
  schoolName?: string | null
  nepStage?: NepStage | null
  status: 'in_progress' | 'completed'
  answers: Record<string, number>
  result?: LensScoringResult | null
  completedAt?: string | null
}

export interface StartLensAssessmentRequest {
  instrumentCode: string
  subjectPersonId: string
  subjectStudentId?: string
  respondentRole: RespondentRole
  observerCode: string
  language?: LensInstrumentLanguage
  schoolName?: string
  nepStage?: NepStage
}

export interface SubmitLensAnswerRequest {
  assessmentId: string
  itemKey: string
  activityId?: string
  responseCode: ResponseCode
}

export interface SubmitLensAnswerResponse {
  assessmentId: string
  itemKey: string
  responseCode: ResponseCode
  answeredCount: number
  totalItems: number
}

export interface CompleteLensAssessmentRequest {
  assessmentId: string
}

export interface CompleteLensAssessmentResponse {
  assessmentId: string
  status: 'completed'
  completedAt: string
  scoring: LensScoringResult
}
