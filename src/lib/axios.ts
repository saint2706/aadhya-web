import axios from 'axios'

// Token storage key (must match authService)
const TOKEN_KEY = 'auth_token'

// Get base URL from environment variable
const DEFAULT_API_BASE_URL = import.meta.env.PROD
  ? 'https://api.urf.buildstack.space/api'
  : 'http://localhost:3001/api'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || DEFAULT_API_BASE_URL

export interface ApiErrorDetails {
  status?: number
  code?: string
  data?: unknown
  response?: unknown
}

export class ApiError extends Error {
  public readonly status?: number
  public readonly code?: string
  public readonly data?: unknown
  public readonly response?: unknown

  constructor(message: string, details: ApiErrorDetails = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = details.status
    this.code = details.code
    this.data = details.data
    this.response = details.response
  }
}

// Create axios instance with default config
export const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000, // 10 seconds
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor to add JWT token
axiosInstance.interceptors.request.use(
  config => {
    // Get token directly from localStorage to avoid circular dependency
    const token = localStorage.getItem(TOKEN_KEY)

    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`
    } else if (!config.url?.includes('/auth/')) {
      console.warn(
        `[Auth] No token found for request: ${config.method?.toUpperCase()} ${config.url}`
      )
    }

    return config
  },
  error => {
    return Promise.reject(error)
  }
)

// Response interceptor to handle errors
axiosInstance.interceptors.response.use(
  response => {
    return response
  },
  error => {
    // Handle 401 Unauthorized - logout and redirect
    if (error.response?.status === 401) {
      // Clear auth data directly to avoid circular dependency
      localStorage.removeItem(TOKEN_KEY)
      localStorage.removeItem('auth_user')
      window.location.href = '/login'
    }

    const payload = error.response?.data as
      | { message?: string; code?: string; data?: Record<string, unknown> }
      | undefined
    const errorMessage =
      payload?.message || error.message || 'An unexpected error occurred'
    const extractedData = payload?.data ?? payload
    const extractedCode =
      typeof payload?.data?.code === 'string'
        ? payload.data.code
        : typeof payload?.code === 'string'
          ? payload.code
          : undefined

    return Promise.reject(
      new ApiError(errorMessage, {
        status: error.response?.status,
        code: extractedCode,
        data: extractedData,
        response: error.response,
      })
    )
  }
)

export default axiosInstance
