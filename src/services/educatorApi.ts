import { axiosInstance } from '@/lib/axios'

export interface Child {
  id: string
  name: string
  username: string
  yob: number
  role: string
  createdAt: string
  /** False for old links, which are listed but give no rights. */
  hasAccess?: boolean
}

/** One intelligence from the Lens results; `score` only for people who may see it. */
export interface LensBand {
  legacyKey: string
  band: string
  bandLabel: string
  guidance: string
  top3: boolean
  score?: number | null
}

export interface LensResults {
  scoringModel: 'LEGACY_SUM' | 'EVIDENCE_STEP'
  results: LensBand[]
}

/** Lens report; the server leaves out numbers and bands the viewer may not see. */
export interface LensReport {
  totalActiveStatements: number
  answeredCount?: number
  domains: {
    legacyKey: string
    score: number | null
    bandLabel: string | null
    guidance: string | null
    reCheckDue: boolean
  }[]
}

export const educatorApi = {
  fetchMyChildren: async (): Promise<Child[]> => {
    const response = await axiosInstance.get('/v1/persons/my-children')
    const result = response.data.data ?? response.data
    return Array.isArray(result) ? result : []
  },

  fetchChildById: async (childId: string) => {
    const response = await axiosInstance.get(`/v1/persons/${childId}`)
    return response.data.data ?? response.data
  },

  fetchLensReport: async (personId: string): Promise<LensReport> => {
    const response = await axiosInstance.get(`/v1/lens/${personId}/report`)
    return response.data.data ?? response.data
  },

  fetchLensResults: async (personId: string): Promise<LensResults> => {
    const response = await axiosInstance.get(`/v1/lens/${personId}/results`)
    return response.data.data ?? response.data
  },

  fetchAssessments: async () => {
    const response = await axiosInstance.get('/v1/assessments')
    return response.data.data || response.data
  },

  fetchAssessmentById: async (assessmentId: string) => {
    const response = await axiosInstance.get(`/v1/assessments/${assessmentId}`)
    return response.data.data || response.data
  },

  createAssessment: async (data: {
    name: string
    description: string
    introduction?: string
    conclusion?: string
  }) => {
    const response = await axiosInstance.post('/v1/assessments', data)
    return response.data.data || response.data
  },

  updateAssessment: async (
    assessmentId: string,
    data: {
      name?: string
      description?: string
      introduction?: string
      conclusion?: string
    }
  ) => {
    const response = await axiosInstance.patch(
      `/v1/assessments/${assessmentId}`,
      data
    )
    return response.data.data || response.data
  },

  deleteAssessment: async (assessmentId: string): Promise<void> => {
    await axiosInstance.delete(`/v1/assessments/${assessmentId}`)
  },

  fetchActivities: async (assessmentId: string) => {
    const response = await axiosInstance.get(
      `/v1/activities/entity?assessmentId=${assessmentId}`
    )
    return response.data.data || response.data
  },

  createActivity: async (data: {
    assessmentId: string
    type: string
    domain: string
    attribute?: string
    key?: string
    label?: string
    icon?: string
    title?: string
    subtitle?: string
    snippet?: string
    description?: string
    paragraph1?: string
    paragraph2?: string
    media?: string
    metadata?: Record<string, unknown>
  }) => {
    const response = await axiosInstance.post('/v1/activities/entity', data)
    return response.data.data || response.data
  },

  updateActivity: async (
    activityId: string,
    data: {
      type?: string
      domain?: string
      attribute?: string
      key?: string
      label?: string
      icon?: string
      title?: string
      subtitle?: string
      snippet?: string
      description?: string
      paragraph1?: string
      paragraph2?: string
      media?: string
      metadata?: Record<string, unknown>
    }
  ) => {
    const response = await axiosInstance.patch(
      `/v1/activities/entity/${activityId}`,
      data
    )
    return response.data.data || response.data
  },

  deleteActivity: async (activityId: string): Promise<void> => {
    await axiosInstance.delete(`/v1/activities/entity/${activityId}`)
  },
}
