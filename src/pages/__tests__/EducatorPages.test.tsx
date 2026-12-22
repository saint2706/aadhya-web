import { describe, expect, it, vi } from 'vitest'
import { screen } from '@testing-library/react'
import { Route, Routes } from 'react-router-dom'
import { render } from '@/test/utils'
import { ApiError } from '@/lib/axios'
import AssessmentActivities from '@/pages/educator/AssessmentActivities'
import Assessments from '@/pages/educator/Assessments'
import ChildProfile from '@/pages/educator/ChildProfile'
import { authService } from '@/services/authService'
import { educatorApi } from '@/services/educatorApi'

vi.mock('@/services/authService')
vi.mock('@/services/educatorApi')

const signInAs = (role: string) =>
  vi.mocked(authService.getUser).mockReturnValue({
    id: 'u1',
    name: 'Ravi',
    username: 'ravi',
    yob: 1990,
    role,
  })

const openStudent = () => {
  vi.mocked(educatorApi.fetchChildById).mockResolvedValue({
    id: 's1',
    name: 'Asha',
    username: 'asha',
    yob: 2012,
  })
  render(
    <Routes>
      <Route path='/children/:childId' element={<ChildProfile />} />
    </Routes>,
    { initialEntries: ['/children/s1'] }
  )
}

describe('student page', () => {
  it('shows the Lens results the server sends', async () => {
    vi.mocked(educatorApi.fetchLensReport).mockResolvedValue({
      totalActiveStatements: 64,
      answeredCount: 8,
      domains: [
        {
          legacyKey: 'MUSICAL',
          score: 77.3,
          bandLabel: 'Strong',
          guidance: 'Dominant.',
          reCheckDue: false,
        },
        {
          legacyKey: 'LINGUISTIC',
          score: null,
          bandLabel: 'Under Research',
          guidance: 'More observations needed.',
          reCheckDue: false,
        },
      ],
    })
    openStudent()
    expect(await screen.findByText('8 of 64 statements answered')).toBeVisible()
    expect(
      screen.getByRole('row', { name: /musical 77.3 Strong/ })
    ).toBeVisible()
    expect(
      screen.getByRole('row', { name: /linguistic - Under Research/ })
    ).toBeVisible()
  })

  it('shows progress when the report needs every answer', async () => {
    vi.mocked(educatorApi.fetchLensReport).mockRejectedValue(
      new ApiError('incomplete', {
        status: 422,
        data: { answeredCount: 3, requiredCount: 64 },
      })
    )
    openStudent()
    expect(await screen.findByText(/^3 of 64 Lens statements/)).toBeVisible()
  })

  it('reports a failure instead of zero answers', async () => {
    vi.mocked(educatorApi.fetchLensReport).mockRejectedValue(new Error('down'))
    openStudent()
    expect(
      await screen.findByText('Lens results could not be loaded.')
    ).toBeVisible()
  })
})

describe('assessment pages', () => {
  const activity = { id: 'a1', type: 'mcq', domain: 'intelligence' }
  const assessment = { id: 'x1', name: 'Lens', description: 'd' }

  it.each([
    ['TEACHER', 0],
    ['FACILITATOR', 0],
    ['URF_ADMIN', 3],
  ])('gives %s %i change buttons on each page', async (role, count) => {
    signInAs(role)
    vi.mocked(educatorApi.fetchAssessments).mockResolvedValue([assessment])
    vi.mocked(educatorApi.fetchAssessmentById).mockResolvedValue(assessment)
    vi.mocked(educatorApi.fetchActivities).mockResolvedValue([activity])

    const list = render(<Assessments />)
    await screen.findByText('Lens')
    // One more button opens the activities, for everyone
    expect(screen.getAllByRole('button')).toHaveLength(count + 1)
    list.unmount()

    render(
      <Routes>
        <Route path='/x/:assessmentId' element={<AssessmentActivities />} />
      </Routes>,
      { initialEntries: ['/x/x1'] }
    )
    await screen.findByText('mcq')
    // One more button goes back
    expect(screen.getAllByRole('button')).toHaveLength(count + 1)
  })
})
