import type { LucideIcon } from 'lucide-react'

export interface DomainProfileConfig {
  domain: 'intelligence' | 'physical'
  title: string
  icon: LucideIcon
  color: string
  basePath: string
  attributes: { value: string; label: string; icon?: LucideIcon }[]
}

export interface ScoresQuery {
  data?: Record<string, number>
  isLoading: boolean
  isError: boolean
  error: Error | null
  refetch: () => unknown
}
