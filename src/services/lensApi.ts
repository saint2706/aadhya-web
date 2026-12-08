import { axiosInstance } from '@/lib/axios'
import { mapUiLocaleToLensLanguage } from '@/lib/lens-student-id'
import type { ApiResponse } from '@/types'
import type {
  CompleteLensAssessmentRequest,
  CompleteLensAssessmentResponse,
  LensAssessmentRecord,
  LensInstrumentPayload,
  StartLensAssessmentRequest,
  SubmitLensAnswerRequest,
  SubmitLensAnswerResponse,
} from '@/types/lens-instrument'

export const lensApi = {
  fetchInstrument: async (
    instrumentCode = 'EBA_OBS',
    uiLang = 'en'
  ): Promise<LensInstrumentPayload> => {
    const mappedLang = mapUiLocaleToLensLanguage(uiLang)
    const response = await axiosInstance.get<
      ApiResponse<LensInstrumentPayload>
    >(`/v1/lens/instruments/${instrumentCode}`, {
      params: { lang: mappedLang },
    })
    return response.data.data
  },

  startAssessment: async (
    payload: StartLensAssessmentRequest
  ): Promise<LensAssessmentRecord> => {
    const response = await axiosInstance.post<
      ApiResponse<LensAssessmentRecord>
    >('/v1/lens/assessments/start', payload)
    return response.data.data
  },

  submitAnswer: async (
    payload: SubmitLensAnswerRequest
  ): Promise<SubmitLensAnswerResponse> => {
    const response = await axiosInstance.post<
      ApiResponse<SubmitLensAnswerResponse>
    >('/v1/lens/assessments/answer', payload)
    return response.data.data
  },

  completeAssessment: async (
    payload: CompleteLensAssessmentRequest
  ): Promise<CompleteLensAssessmentResponse> => {
    const response = await axiosInstance.post<
      ApiResponse<CompleteLensAssessmentResponse>
    >('/v1/lens/assessments/complete', payload)
    return response.data.data
  },

  fetchAssessment: async (
    assessmentId: string
  ): Promise<LensAssessmentRecord> => {
    const response = await axiosInstance.get<ApiResponse<LensAssessmentRecord>>(
      `/v1/lens/assessments/${assessmentId}`
    )
    return response.data.data
  },
}
