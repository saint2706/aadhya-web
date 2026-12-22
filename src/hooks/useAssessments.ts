import { useQuery, UseQueryResult } from '@tanstack/react-query'
import { axiosInstance } from '@/lib/axios'
import { useChosenStudent } from '@/contexts/StudentContext'
import { activitiesApi } from '@/services/activitiesApi'
import { authService } from '@/services/authService'
import { Activity, ApiResponse, Assessment } from '@/types'

// Types
export interface AssessmentsResponse {
  assessments: Assessment[]
}

export interface UserResponse {
  id: string
  activityId: string
  personId: string
  domain: string
  attribute?: string
  responseData: unknown
  newScore?: string | number
  scoreChange?: string | number
  createdAt: string
  activity: Activity
}

// Query Keys
const ASSESSMENTS_KEYS = {
  all: ['assessments'] as const,
  lists: () => [...ASSESSMENTS_KEYS.all, 'list'] as const,
  list: () => [...ASSESSMENTS_KEYS.lists()] as const,
  details: () => [...ASSESSMENTS_KEYS.all, 'detail'] as const,
  detail: (id: string) => [...ASSESSMENTS_KEYS.details(), id] as const,
  myResponses: (userId?: string, studentId?: string) =>
    ['responses', 'my-responses', userId, studentId] as const,
}

// API Functions
const assessmentsApi = {
  fetchAssessments: async (): Promise<Assessment[]> => {
    const response =
      await axiosInstance.get<ApiResponse<Assessment[]>>('/v1/assessments')
    return response.data.data
  },

  fetchAssessmentById: async (assessmentId: string): Promise<Assessment> => {
    const response = await axiosInstance.get<ApiResponse<Assessment>>(
      `/v1/assessments/${assessmentId}`
    )
    return response.data.data
  },
}

// Hooks

/**
 * Hook to fetch all assessments
 * @returns Query result with assessments data
 */
export const useAssessments = (): UseQueryResult<Assessment[], Error> => {
  return useQuery({
    queryKey: ASSESSMENTS_KEYS.list(),
    queryFn: assessmentsApi.fetchAssessments,
  })
}

/**
 * Hook to fetch a single assessment by ID
 * @param assessmentId - The assessment ID
 * @param enabled - Whether the query should run (default: true if assessmentId exists)
 * @returns Query result with assessment data
 */
export const useAssessment = (
  assessmentId: string | undefined,
  enabled = true
): UseQueryResult<Assessment, Error> => {
  return useQuery({
    queryKey: ASSESSMENTS_KEYS.detail(assessmentId || ''),
    queryFn: () => assessmentsApi.fetchAssessmentById(assessmentId!),
    enabled: enabled && !!assessmentId,
  })
}

/**
 * Hook to fetch the current user's answers, about the chosen student if there is one
 * @returns Query result with user responses
 */
export const useMyResponses = (): UseQueryResult<UserResponse[], Error> => {
  const student = useChosenStudent()
  return useQuery({
    queryKey: ASSESSMENTS_KEYS.myResponses(
      authService.getUser()?.id,
      student?.id
    ),
    queryFn: () => activitiesApi.fetchMyResponses(student?.id),
  })
}

// Export query keys for use in other parts of the app if needed
export { ASSESSMENTS_KEYS }
