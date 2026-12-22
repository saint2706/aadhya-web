import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import {
  useCompleteLensAssessment,
  useLensInstrument,
  useStartLensAssessment,
  useSubmitLensAnswer,
} from '@/hooks/useLensAssessment'
import { ApiError } from '@/lib/axios'
import { mapUiLocaleToLensLanguage } from '@/lib/lens-student-id'
import { startLensAssessmentSchema } from '@/schemas/lens-assessment'
import { authService } from '@/services/authService'
import type {
  LensScoringResult,
  NepStage,
  RespondentRole,
  ResponseCode,
} from '@/types/lens-instrument'

const ROLES: readonly RespondentRole[] = [
  'TEACHER',
  'PARENT',
  'FACILITATOR',
  'SELF',
]
const STAGES: readonly NepStage[] = [
  'Foundational',
  'Preparatory',
  'Middle',
  'Secondary',
  'Post-Secondary',
]

function formatApiError(err: unknown): string {
  if (err instanceof ApiError) {
    if (err.status === 422 && err.code === 'INCOMPLETE') {
      const details = err.data as
        | { missingDisplayOrders?: number[] }
        | undefined
      const missing = details?.missingDisplayOrders?.join(', ')
      return missing
        ? `Assessment incomplete. Missing statements: ${missing}`
        : err.message
    }
    if (err.status === 403 && err.code === 'CONSENT_REQUIRED') {
      return `Project O consent required: ${err.message}`
    }
    return err.message
  }
  return err instanceof Error ? err.message : 'Unexpected error occurred'
}

export default function LensAssessment() {
  const { i18n } = useTranslation()
  const currentUser = authService.getUser()
  const instrumentLanguage = mapUiLocaleToLensLanguage(i18n.language)

  const [subjectPersonId, setSubjectPersonId] = useState(currentUser?.id || '')
  const [subjectStudentId, setSubjectStudentId] = useState('')
  const [respondentRole, setRespondentRole] =
    useState<RespondentRole>('TEACHER')
  const [observerCode, setObserverCode] = useState('T-A')
  const [nepStage, setNepStage] = useState<NepStage>('Secondary')
  const [schoolName, setSchoolName] = useState('')

  const [assessmentId, setAssessmentId] = useState<string | null>(null)
  const [selectedAnswers, setSelectedAnswers] = useState<
    Record<string, ResponseCode>
  >({})
  const [scoringResult, setScoringResult] = useState<LensScoringResult | null>(
    null
  )
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const instrumentQuery = useLensInstrument('EBA_OBS', i18n.language)
  const startMutation = useStartLensAssessment()
  const answerMutation = useSubmitLensAnswer()
  const completeMutation = useCompleteLensAssessment()

  const handleStart = async (event: FormEvent) => {
    event.preventDefault()
    setErrorMessage(null)

    const trimmedStudentId = subjectStudentId.trim()
    const trimmedSchool = schoolName.trim()
    const parsed = startLensAssessmentSchema.safeParse({
      instrumentCode: 'EBA_OBS',
      subjectPersonId: subjectPersonId.trim(),
      subjectStudentId: trimmedStudentId || undefined,
      respondentRole,
      observerCode: observerCode.trim(),
      language: instrumentLanguage,
      schoolName: trimmedSchool || undefined,
      nepStage,
    })

    if (!parsed.success) {
      setErrorMessage(
        parsed.error.issues[0]?.message || 'Invalid assessment setup inputs'
      )
      return
    }

    try {
      const record = await startMutation.mutateAsync({
        instrumentCode: parsed.data.instrumentCode,
        subjectPersonId: parsed.data.subjectPersonId,
        subjectStudentId: parsed.data.subjectStudentId,
        respondentRole: parsed.data.respondentRole,
        observerCode: parsed.data.observerCode,
        language: parsed.data.language,
        schoolName: parsed.data.schoolName,
        nepStage: parsed.data.nepStage,
      })
      setAssessmentId(record.id)
      setSelectedAnswers({})
      setScoringResult(null)
    } catch (err) {
      setErrorMessage(formatApiError(err))
    }
  }

  const handleSelectAnswer = async (
    itemKey: string,
    responseCode: ResponseCode
  ) => {
    if (!assessmentId) {
      return
    }
    setErrorMessage(null)
    setSelectedAnswers(prev => ({ ...prev, [itemKey]: responseCode }))
    try {
      await answerMutation.mutateAsync({
        assessmentId,
        itemKey,
        responseCode,
      })
    } catch (err) {
      setErrorMessage(formatApiError(err))
    }
  }

  const handleComplete = async () => {
    if (!assessmentId) {
      return
    }
    setErrorMessage(null)
    try {
      const completed = await completeMutation.mutateAsync({ assessmentId })
      setScoringResult(completed.scoring)
    } catch (err) {
      setErrorMessage(formatApiError(err))
    }
  }

  const instrumentData = instrumentQuery.data

  return (
    <main className='max-w-4xl mx-auto p-6 space-y-6'>
      <header className='space-y-1'>
        <h1 className='text-2xl font-bold'>Project A: Lens Assessment</h1>
        <p className='text-sm text-gray-600'>
          Server-authoritative ZERO_FLOOR_V1 scoring (instrument language:{' '}
          {instrumentLanguage})
        </p>
      </header>

      {errorMessage && (
        <div
          role='alert'
          className='p-4 rounded border border-red-300 bg-red-50 text-red-800'
        >
          {errorMessage}
        </div>
      )}

      {!assessmentId && (
        <form onSubmit={handleStart} className='space-y-4 border p-4 rounded'>
          <h2 className='text-lg font-semibold'>Start Assessment</h2>

          <div>
            <label
              htmlFor='lens-person-id'
              className='block text-sm font-medium mb-1'
            >
              Subject Person UUID
            </label>
            <input
              id='lens-person-id'
              type='text'
              value={subjectPersonId}
              onChange={e => setSubjectPersonId(e.target.value)}
              className='w-full border rounded px-3 py-2'
              placeholder='550e8400-e29b-41d4-a716-446655440000'
            />
          </div>

          <div>
            <label
              htmlFor='lens-student-id'
              className='block text-sm font-medium mb-1'
            >
              Project O Student ID (optional)
            </label>
            <input
              id='lens-student-id'
              type='text'
              value={subjectStudentId}
              onChange={e => setSubjectStudentId(e.target.value)}
              className='w-full border rounded px-3 py-2'
              placeholder='GA-05-DEM-00107-1'
            />
          </div>

          <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
            <div>
              <label
                htmlFor='lens-role'
                className='block text-sm font-medium mb-1'
              >
                Respondent Role
              </label>
              <select
                id='lens-role'
                value={respondentRole}
                onChange={e =>
                  setRespondentRole(e.target.value as RespondentRole)
                }
                className='w-full border rounded px-3 py-2'
              >
                {ROLES.map(role => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor='lens-observer-code'
                className='block text-sm font-medium mb-1'
              >
                Observer Code
              </label>
              <input
                id='lens-observer-code'
                type='text'
                value={observerCode}
                onChange={e => setObserverCode(e.target.value)}
                className='w-full border rounded px-3 py-2'
              />
            </div>

            <div>
              <label
                htmlFor='lens-stage'
                className='block text-sm font-medium mb-1'
              >
                NEP Stage
              </label>
              <select
                id='lens-stage'
                value={nepStage}
                onChange={e => setNepStage(e.target.value as NepStage)}
                className='w-full border rounded px-3 py-2'
              >
                {STAGES.map(stage => (
                  <option key={stage} value={stage}>
                    {stage}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor='lens-school-name'
                className='block text-sm font-medium mb-1'
              >
                School Name (optional)
              </label>
              <input
                id='lens-school-name'
                type='text'
                value={schoolName}
                onChange={e => setSchoolName(e.target.value)}
                className='w-full border rounded px-3 py-2'
              />
            </div>
          </div>

          <button
            type='submit'
            disabled={startMutation.isPending}
            className='px-4 py-2 bg-blue-600 text-white rounded'
          >
            {startMutation.isPending ? 'Starting...' : 'Start Lens Assessment'}
          </button>
        </form>
      )}

      {assessmentId && !scoringResult && (
        <section className='space-y-4'>
          <div className='flex items-center justify-between'>
            <h2 className='text-lg font-semibold'>
              Statements ({Object.keys(selectedAnswers).length}/
              {instrumentData?.items.length ?? 0} answered)
            </h2>
            <button
              type='button'
              onClick={handleComplete}
              disabled={completeMutation.isPending}
              className='px-4 py-2 bg-green-600 text-white rounded'
            >
              {completeMutation.isPending
                ? 'Scoring...'
                : 'Complete Assessment'}
            </button>
          </div>

          {instrumentQuery.isLoading && <p>Loading Lens instrument...</p>}
          {instrumentQuery.isError && (
            <p role='alert'>{formatApiError(instrumentQuery.error)}</p>
          )}

          {instrumentData?.items.map(item => (
            <fieldset
              key={item.itemKey}
              className='border rounded p-4 space-y-2'
            >
              <legend className='font-medium text-sm'>
                {item.displayOrder}. {item.text}
              </legend>
              <div className='flex flex-wrap gap-2'>
                {instrumentData.responseScale.map(option => {
                  const isSelected =
                    selectedAnswers[item.itemKey] === option.code
                  return (
                    <button
                      key={option.code}
                      type='button'
                      aria-pressed={isSelected}
                      onClick={() =>
                        handleSelectAnswer(item.itemKey, option.code)
                      }
                      className={`px-3 py-1 border rounded text-sm ${
                        isSelected ? 'bg-blue-600 text-white' : 'bg-white'
                      }`}
                    >
                      {option.label}
                    </button>
                  )
                })}
              </div>
            </fieldset>
          ))}
        </section>
      )}

      {scoringResult && (
        <section className='border rounded p-4 space-y-4'>
          <h2 className='text-xl font-semibold'>Lens Results</h2>
          {scoringResult.top3 && (
            <p className='text-sm'>
              Top 3 Intelligences: {scoringResult.top3.join(', ')}
            </p>
          )}
          <ul className='space-y-2'>
            {scoringResult.domains.map(domain => (
              <li
                key={domain.code}
                className='flex justify-between border-b pb-1 text-sm'
              >
                <span>
                  {domain.rank !== undefined && `#${domain.rank} `}
                  {domain.code}
                </span>
                <span>
                  {domain.points !== undefined &&
                    `${domain.points}/${domain.maxPoints} (${domain.pct}%) `}
                  {domain.band ?? 'UNASSESSED'}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  )
}
