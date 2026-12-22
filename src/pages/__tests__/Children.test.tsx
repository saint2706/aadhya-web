import { describe, expect, it, vi } from 'vitest'
import { screen } from '@testing-library/react'
import { Route, Routes } from 'react-router-dom'
import { render } from '@/test/utils'
import EducatorRoute from '@/components/auth/EducatorRoute'
import Children from '@/pages/educator/Children'
import { authService } from '@/services/authService'
import { educatorApi } from '@/services/educatorApi'

vi.mock('@/services/authService')
vi.mock('@/services/educatorApi')

const openAs = (role: string) => {
  vi.mocked(authService.isAuthenticated).mockReturnValue(true)
  vi.mocked(authService.getUser).mockReturnValue({
    id: 't1',
    name: 'Ravi',
    username: 'ravi',
    yob: 1990,
    role,
  })
  vi.mocked(educatorApi.fetchMyChildren).mockResolvedValue([
    {
      id: 's1',
      name: 'Asha',
      username: 'asha',
      yob: 2012,
      role: 'STUDENT',
      createdAt: '2026-11-01T00:00:00Z',
    },
  ])
  render(
    <Routes>
      <Route
        path='/dashboard/children'
        element={
          <EducatorRoute>
            <Children />
          </EducatorRoute>
        }
      />
      <Route path='/' element='home page' />
    </Routes>,
    { initialEntries: ['/dashboard/children'] }
  )
}

describe('Children', () => {
  it.each(['TEACHER', 'FACILITATOR', 'educator'])(
    'lists linked children for %s without edit or delete',
    async role => {
      openAs(role)
      expect(await screen.findByText('Asha')).toBeInTheDocument()
      expect(screen.queryByRole('button')).not.toBeInTheDocument()
    }
  )

  it.each(['PARENT', 'STUDENT', 'URF_ADMIN'])('sends %s home', role => {
    openAs(role)
    expect(screen.getByText('home page')).toBeInTheDocument()
  })
})
