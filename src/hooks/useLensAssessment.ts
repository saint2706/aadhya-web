import { useMutation, useQuery } from '@tanstack/react-query'
import { lensApi } from '@/services/lensApi'
import type {
  CompleteLensAssessmentRequest,
  StartLensAssessmentRequest,
  SubmitLensAnswerRequest,
} from '@/types/lens-instrument'

export const LENS_QUERY_KEYS = {
  instrument: (code: string, lang: string) =>
    ['lens', 'instrument', code, lang] as const,
  assessment: (id: string) => ['lens', 'assessment', id] as const,
}

export function useLensInstrument(instrumentCode = 'EBA_OBS', uiLang = 'en') {
  return useQuery({
    queryKey: LENS_QUERY_KEYS.instrument(instrumentCode, uiLang),
    queryFn: () => lensApi.fetchInstrument(instrumentCode, uiLang),
  })
}

export function useLensAssessmentRecord(assessmentId: string | null) {
  return useQuery({
    queryKey: LENS_QUERY_KEYS.assessment(assessmentId || ''),
    queryFn: () => lensApi.fetchAssessment(assessmentId!),
    enabled: !!assessmentId,
  })
}

export function useStartLensAssessment() {
  return useMutation({
    mutationFn: (payload: StartLensAssessmentRequest) =>
      lensApi.startAssessment(payload),
  })
}

export function useSubmitLensAnswer() {
  return useMutation({
    mutationFn: (payload: SubmitLensAnswerRequest) =>
      lensApi.submitAnswer(payload),
  })
}

export function useCompleteLensAssessment() {
  return useMutation({
    mutationFn: (payload: CompleteLensAssessmentRequest) =>
      lensApi.completeAssessment(payload),
  })
}
