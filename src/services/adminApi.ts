import { axiosInstance } from '@/lib/axios'

export interface PersonSummary {
  id: string
  name: string
  username: string | null
  role: string
}

export interface ScoreChangeRequest {
  id: string
  personId: string
  intelligence: string
  currentValue: number
  requestedValue: number
  reason: string
  requestedBy: string
  requestedAt: string
  status: 'PENDING' | 'CONFIRM_NEEDED' | 'APPLIED' | 'REJECTED'
  appliedBy: string | null
  rejectedReason: string | null
}

export const adminApi = {
  // shortcut: the first 1000 accounts, add a search when there are more
  fetchPersons: async (): Promise<PersonSummary[]> => {
    const response = await axiosInstance.get('/v1/persons?page=1&limit=1000')
    return response.data.data.data
  },

  fetchScoreChanges: async (
    personId: string
  ): Promise<ScoreChangeRequest[]> => {
    const response = await axiosInstance.get(`/v1/overrides/person/${personId}`)
    return response.data.data
  },

  applyScoreChange: async (id: string, password: string): Promise<void> => {
    await axiosInstance.post(`/v1/overrides/${id}/apply`, { password })
  },

  confirmScoreChange: async (id: string, password: string): Promise<void> => {
    await axiosInstance.post(`/v1/overrides/${id}/confirm`, { password })
  },

  rejectScoreChange: async (
    id: string,
    rejectedReason: string
  ): Promise<void> => {
    await axiosInstance.post(`/v1/overrides/${id}/reject`, { rejectedReason })
  },
}
