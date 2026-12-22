import { describe, expect, it, vi } from 'vitest'
import { screen } from '@testing-library/react'
import { render } from '@/test/utils'
import AppRouter from '@/router/AppRouter'
import { authService } from '@/services/authService'

vi.mock('@/services/authService')
vi.mock('@/services/educatorApi')
vi.mock('@/pages/person/Home', () => ({ default: () => 'home page' }))
vi.mock('@/pages/educator/Dashboard', () => ({ default: () => 'teacher home' }))
vi.mock('@/pages/educator/Children', () => ({ default: () => 'children' }))
vi.mock('@/pages/educator/ChildProfile', () => ({ default: () => 'student' }))
vi.mock('@/pages/educator/Assessments', () => ({ default: () => 'list' }))
vi.mock('@/pages/educator/AssessmentActivities', () => ({
  default: () => 'activities',
}))
vi.mock('@/pages/educator/AdminActivityEditor', () => ({
  default: () => 'editor',
}))

const LIST = '/dashboard/assessments'

describe('dashboard access', () => {
  it.each([
    ['URF_ADMIN', LIST, 'list'],
    ['URF_ADMIN', `${LIST}/x/activities`, 'activities'],
    ['URF_ADMIN', `${LIST}/x/activities/a/edit`, 'editor'],
    ['URF_ADMIN', '/dashboard', 'home page'],
    ['URF_ADMIN', '/dashboard/children', 'home page'],
    ['URF_ADMIN', '/dashboard/children/s', 'home page'],
    ['TEACHER', '/dashboard', 'teacher home'],
    ['TEACHER', '/dashboard/children/s', 'student'],
    ['TEACHER', LIST, 'list'],
    ['TEACHER', `${LIST}/x/activities/a/edit`, 'home page'],
    ['PARENT', LIST, 'home page'],
    ['STUDENT', LIST, 'home page'],
  ])('%s opening %s gets %s', async (role, path, text) => {
    vi.mocked(authService.isAuthenticated).mockReturnValue(true)
    vi.mocked(authService.getUser).mockReturnValue({
      id: 'u1',
      name: 'Ravi',
      username: 'ravi',
      yob: 1990,
      role,
    })
    render(<AppRouter />, { initialEntries: [path] })
    expect(await screen.findByText(text)).toBeInTheDocument()
  })
})
